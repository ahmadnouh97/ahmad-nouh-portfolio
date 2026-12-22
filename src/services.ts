// Runtime configuration, the Turnstile check, and requests shared by the AI Twin and the contact form.
interface Config { siteKey: string; chat: boolean; lead: boolean }
type Turnstile = { render: (container: HTMLElement, options: Record<string, unknown>) => string; remove: (id: string) => void };
declare global { interface Window { turnstile?: Turnstile } }
let config: Promise<Config> | undefined;
export const getConfig = () => config ??= fetch('/api/config', { signal: AbortSignal.timeout(10000) }).then(async response => {
  if (!response.ok) throw new Error('Forms are temporarily unavailable. Please email ahmadnouh428@gmail.com.');
  return response.json() as Promise<Config>;
}).catch(error => { config = undefined; throw error; });
let turnstileScript: Promise<void> | undefined;
const widgetIds: Partial<Record<'chat' | 'lead', string>> = {};
export async function securityToken(action: 'chat' | 'lead', siteKey: string, signal?: AbortSignal): Promise<string> {
  signal?.throwIfAborted();
  turnstileScript ??= new Promise<void>((resolve, reject) => {
    if (window.turnstile) return resolve();
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    const timer = setTimeout(() => { script.remove(); reject(new Error('The security check timed out. Please try again.')); }, 15000);
    script.onload = () => { clearTimeout(timer); resolve(); };
    script.onerror = () => { clearTimeout(timer); script.remove(); reject(new Error('The security check could not load. Please email Ahmad.')); };
    document.head.append(script);
  }).catch(error => { turnstileScript = undefined; throw error; });
  await turnstileScript;
  signal?.throwIfAborted();
  const container = document.querySelector<HTMLElement>(`#${action}-challenge`)!;
  if (widgetIds[action]) window.turnstile!.remove(widgetIds[action]!);
  container.replaceChildren();
  return new Promise((resolve, reject) => {
    const finish = (error?: Error, token?: string) => {
      clearTimeout(timer); signal?.removeEventListener('abort', abort);
      if (error) reject(error); else resolve(token!);
    };
    const abort = () => {
      if (widgetIds[action]) window.turnstile!.remove(widgetIds[action]!);
      delete widgetIds[action];
      finish(new DOMException('Response stopped.', 'AbortError'));
    };
    const timer = setTimeout(() => finish(new Error('The security check expired. Please try again.')), 120000);
    signal?.addEventListener('abort', abort, { once: true });
    widgetIds[action] = window.turnstile!.render(container, {
      sitekey: siteKey, action, theme: 'auto', appearance: 'interaction-only',
      callback: (token: string) => finish(undefined, token),
      'error-callback': () => finish(new Error('The security check failed. Please try again.')),
      'expired-callback': () => finish(new Error('The security check expired. Please try again.')),
    });
  });
}
export async function post<T>(path: string, data: unknown): Promise<T> {
  const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: AbortSignal.timeout(40000) });
  const result = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(result.error || 'The request failed. Please try again.');
  return result;
}
export const errorText = (error: unknown) => error instanceof Error && error.name !== 'TimeoutError' ? error.message : 'The request timed out. Please try again or email Ahmad.';
