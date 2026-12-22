import { errorText, getConfig, post, securityToken } from './services.ts';

const leadForm = document.querySelector<HTMLFormElement>('#lead-form')!;
const leadStatus = document.querySelector<HTMLElement>('#lead-status')!;
let submissionId = crypto.randomUUID();
let lastPayload = '';
let leadBusy = false;
leadForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (leadBusy) return;
  const fields = Object.fromEntries(new FormData(leadForm)) as Record<string, string>;
  const payload = JSON.stringify(fields);
  if (payload !== lastPayload) submissionId = crypto.randomUUID();
  lastPayload = payload;
  const send = leadForm.querySelector<HTMLButtonElement>('button')!;
  leadBusy = true; send.disabled = true; send.setAttribute('aria-busy', 'true'); delete leadStatus.dataset.success;
  try {
    leadStatus.textContent = 'Connecting…';
    const settings = await getConfig();
    if (!settings.lead) throw new Error('The contact form is not connected yet. Please email ahmadnouh428@gmail.com directly.');
    leadStatus.textContent = 'Checking your connection…';
    const token = await securityToken('lead', settings.siteKey);
    leadStatus.textContent = 'Sending your message…';
    await post('/api/lead', { ...fields, token, submissionId });
    leadStatus.textContent = 'Your message has been sent to Ahmad. Thank you for getting in touch.';
    leadStatus.dataset.success = 'true'; leadForm.reset(); submissionId = crypto.randomUUID(); lastPayload = '';
  } catch (error) { leadStatus.textContent = errorText(error); }
  finally { leadBusy = false; send.disabled = false; send.removeAttribute('aria-busy'); }
});
