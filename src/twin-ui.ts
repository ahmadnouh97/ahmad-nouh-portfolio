import { readEvents } from './stream.ts';
import { chatRequest } from './chat-limits.ts';
import { answerBlocks } from './chat-format.ts';
import { retryAfterSeconds, retryMessage } from './chat-retry.ts';
import { motionReduced } from './preferences.ts';
import { errorText, getConfig, securityToken } from './services.ts';
import { cases } from './content.ts';

const pageNames = new Map([...cases.map(c => [`/work/${c.slug}/`, `${c.name}: ${c.title}`] as const), ['/#skills', 'Skills'], ['/#projects', 'Other projects'], ['/#contact', 'Contact']]);
type Message = { role: 'user' | 'assistant'; content: string };
const dialog = document.querySelector<HTMLDialogElement>('#twin')!;
const chatInput = document.querySelector<HTMLTextAreaElement>('#chat-input')!;
const chatForm = document.querySelector<HTMLFormElement>('#chat-form')!;
const chatStatus = document.querySelector<HTMLElement>('#chat-status')!;
const announcement = document.querySelector<HTMLElement>('#chat-announcement')!;
const log = document.querySelector<HTMLElement>('#chat-log')!;
const initialGreeting = log.innerHTML;
const sendButton = document.querySelector<HTMLButtonElement>('#send-chat')!;
const stopButton = document.querySelector<HTMLButtonElement>('#stop-chat')!;
const clearButton = document.querySelector<HTMLButtonElement>('#clear-chat')!;
let messages: Message[] = [];
let chatBusy = false, closing = false;
let retryUntil = 0;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
function updateRetry() {
  clearTimeout(retryTimer);
  const remaining = retryUntil - Date.now();
  sendButton.disabled = remaining > 0;
  if (remaining > 0) retryTimer = setTimeout(updateRetry, Math.min(remaining, 60000));
  else if (retryUntil) {
    retryUntil = 0;
    if (!chatBusy) chatStatus.textContent = 'You can try sending your question again.';
  }
}
let activeRequest: AbortController | undefined;
let openingButton: HTMLElement | undefined;
const animateDialog = (opening: boolean) => {
  if (motionReduced()) return Promise.resolve();
  return dialog.animate(opening ? [{ transform: 'translateX(100%)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: opening ? 300 : 180, easing: 'cubic-bezier(.2,.8,.2,1)' }).finished.catch(() => {});
};
document.querySelectorAll<HTMLButtonElement>('[data-open-twin]').forEach(button => button.addEventListener('click', () => {
  if (dialog.open || closing) return;
  openingButton = button;
  dialog.showModal();
  void animateDialog(true);
  if (button.dataset.context) chatInput.value = button.dataset.context;
  chatInput.focus({ preventScroll: true });
}));
async function closeChat() {
  if (closing || !dialog.open) return;
  closing = true; activeRequest?.abort(); dialog.classList.add('closing');
  await animateDialog(false);
  dialog.close(); dialog.classList.remove('closing'); closing = false;
}
document.querySelector('#close-twin')!.addEventListener('click', () => void closeChat());
dialog.addEventListener('cancel', event => { event.preventDefault(); void closeChat(); });
dialog.addEventListener('close', () => openingButton?.focus({ preventScroll: true }));
dialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const controls = [...dialog.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], textarea:not(:disabled)')].filter(element => element.offsetParent !== null);
  const first = controls[0]; const last = controls.at(-1);
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
});
dialog.addEventListener('click', event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) void closeChat();
});
document.querySelector('#chat-contact')!.addEventListener('click', async () => { await closeChat(); document.querySelector<HTMLInputElement>('#lead-form input')?.focus(); });
dialog.addEventListener('click', event => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-question]');
  if (button) { chatInput.value = button.dataset.question!; chatInput.focus(); }
});
clearButton.addEventListener('click', () => {
  if (chatBusy) return;
  messages = []; log.innerHTML = initialGreeting; chatStatus.textContent = retryUntil > Date.now() ? retryMessage(Math.ceil((retryUntil - Date.now()) / 1000)) : ''; announcement.textContent = ''; chatInput.value = ''; chatInput.focus();
});
stopButton.addEventListener('click', () => activeRequest?.abort());
function appendMessage(role: Message['role'], content: string) {
  log.querySelector('.chat-welcome')?.remove();
  const message = document.createElement('div'); message.className = `message ${role}`;
  const author = document.createElement('span'); author.className = 'message-author'; author.textContent = role === 'user' ? 'You' : 'Ahmad’s AI Twin';
  const text = document.createElement('div'); text.className = 'message-content'; text.textContent = content;
  message.append(author, text); log.append(message); log.scrollTop = log.scrollHeight;
  return { message, text };
}
chatInput.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); if (!chatBusy) chatForm.requestSubmit(); }
});
chatForm.addEventListener('submit', async event => {
  event.preventDefault();
  const question = chatInput.value.trim();
  if (chatBusy || !question) return;
  if (retryUntil > Date.now()) { chatStatus.textContent = retryMessage(Math.ceil((retryUntil - Date.now()) / 1000)); return; }
  chatBusy = true; activeRequest = new AbortController();
  const signal = activeRequest.signal;
  sendButton.hidden = true; stopButton.hidden = false; clearButton.disabled = true;
  appendMessage('user', question); chatInput.value = ''; announcement.textContent = '';
  const reply = appendMessage('assistant', '');
  reply.message.classList.add('streaming');
  const dots = document.createElement('span'); dots.className = 'typing-dots'; dots.setAttribute('aria-hidden', 'true'); dots.innerHTML = '<i></i><i></i><i></i>';
  reply.message.append(dots);
  let answer = '', done = false, truncated = false;
  const showToken = (text: string) => {
    const follow = log.scrollHeight - log.scrollTop - log.clientHeight < 70;
    dots.remove(); answer += text; reply.text.textContent = answer;
    if (follow) log.scrollTop = log.scrollHeight;
  };
  try {
    chatStatus.textContent = 'Connecting…';
    const settings = await getConfig();
    signal.throwIfAborted();
    if (!settings.chat) throw new Error('The AI Twin is not connected yet. Please email ahmadnouh428@gmail.com.');
    chatStatus.textContent = 'Checking your connection…';
    const token = await securityToken('chat', settings.siteKey, signal);
    signal.throwIfAborted();
    chatStatus.textContent = 'Preparing your answer…';
    // ponytail: page-memory history only; the last two completed turns keep requests small.
    const payload = chatRequest(messages, question, token);
    const history = payload.messages;
    const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.any([signal, AbortSignal.timeout(60000)]) });
    if (!response.ok) {
      if (response.status === 429) {
        const seconds = retryAfterSeconds(response.headers.get('Retry-After'));
        if (seconds !== undefined) { retryUntil = Date.now() + seconds * 1000; updateRetry(); }
      }
      const result = await response.json() as { error?: string };
      throw new Error(result.error || 'The Twin is temporarily unavailable. Please try again.');
    }
    if (response.headers.get('Content-Type')?.includes('text/event-stream') && response.body) {
      for await (const frame of readEvents(response.body)) {
        signal.throwIfAborted();
        const data = JSON.parse(frame.data) as { text?: string; error?: string; truncated?: boolean };
        if (frame.event === 'error') throw new Error(data.error || 'The response was interrupted.');
        if (frame.event === 'token' && typeof data.text === 'string') { showToken(data.text); chatStatus.textContent = 'Writing…'; }
        if (frame.event === 'done') { done = true; truncated = data.truncated === true; break; }
      }
      if (!done || !answer) throw new Error('The response was interrupted. Please try again.');
    } else {
      const result = await response.json() as { answer?: string; truncated?: boolean };
      if (!result.answer) throw new Error('The Twin could not complete an answer. Please try again.');
      showToken(result.answer); done = true; truncated = result.truncated === true;
    }
    reply.text.replaceChildren(...answerBlocks(answer).map(block => {
      const element = document.createElement(block.kind === 'heading' ? 'h4' : block.kind === 'list' ? 'ul' : block.kind === 'table' ? 'div' : 'p');
      if (block.kind === 'table') {
        element.className = 'chat-table'; element.tabIndex = 0; element.setAttribute('role', 'region'); element.setAttribute('aria-label', 'Response comparison');
        const table = document.createElement('table');
        block.lines.forEach((line, index) => {
          const row = document.createElement('tr');
          line.trim().split('|').slice(1, -1).forEach(value => { const cell = document.createElement(index === 0 ? 'th' : 'td'); if (index === 0) cell.setAttribute('scope', 'col'); cell.textContent = value.trim(); row.append(cell); });
          table.append(row);
        });
        element.append(table);
      } else if (block.kind === 'list') element.append(...block.lines.map(line => {
        const item = document.createElement('li'); item.textContent = line;
        if (/^https:\/\/[^\s]+$/.test(line)) {
          const link = document.createElement('a'), path = line.replace('https://me.nouhlab.com', '');
          // A new tab keeps the conversation, which exists only on this page.
          link.href = path; link.textContent = pageNames.get(path) ?? line.replace(/^https:\/\/|\/$/g, ''); link.target = '_blank'; link.rel = 'noopener noreferrer';
          item.replaceChildren(link);
        }
        return item;
      }));
      else element.textContent = block.lines[0];
      return element;
    }));
    if (!truncated) messages = [...history, { role: 'assistant', content: answer }];
    chatStatus.textContent = truncated ? 'Response limit reached. Ask a more specific follow-up for more detail.' : '';
    announcement.textContent = `AI Twin: ${answer}`;
  } catch (error) {
    chatStatus.textContent = signal.aborted ? 'Response stopped. You can send another question.' : errorText(error);
    if (!chatInput.value) chatInput.value = question;
    if (!answer) reply.message.remove();
  } finally {
    dots.remove(); reply.message.classList.remove('streaming');
    if (answer && (!done || truncated)) {
      const note = document.createElement('small'); note.className = 'message-note'; note.textContent = truncated ? 'Response limit reached' : 'Response incomplete'; reply.message.append(note);
      announcement.textContent = `Partial AI Twin response: ${answer}`;
    }
    chatBusy = false; activeRequest = undefined; sendButton.hidden = false; stopButton.hidden = true; clearButton.disabled = false;
    if (dialog.open && !closing) chatInput.focus({ preventScroll: true });
  }
});
