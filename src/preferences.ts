// Theme, motion, and the small-screen menu.
const root = document.documentElement;
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const store = (key: string, value: string | null) => {
  try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* The choice still applies to this page. */ }
};

/** True when movement should be skipped: the footer switch wins over the device setting. */
export const motionReduced = () => root.dataset.motion === 'paused' || (reducedMotion.matches && root.dataset.motion !== 'on');

export function initPreferences() {
  const theme = document.querySelector<HTMLButtonElement>('#theme')!, systemTheme = document.querySelector<HTMLButtonElement>('#system-theme')!;
  const syncTheme = () => {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches;
    theme.setAttribute('aria-checked', String(dark));
    theme.title = dark ? 'Switch to light theme' : 'Switch to dark theme';
    systemTheme.hidden = !root.dataset.theme;
  };
  theme.addEventListener('click', () => { root.dataset.theme = theme.getAttribute('aria-checked') === 'true' ? 'light' : 'dark'; store('portfolio-theme', root.dataset.theme); syncTheme(); });
  systemTheme.addEventListener('click', () => { delete root.dataset.theme; store('portfolio-theme', null); syncTheme(); theme.focus(); });
  systemDark.addEventListener('change', syncTheme);
  syncTheme();

  const motion = document.querySelector<HTMLButtonElement>('#motion-toggle')!;
  const syncMotion = () => {
    const paused = motionReduced();
    motion.setAttribute('aria-pressed', String(paused));
    motion.textContent = paused ? 'Turn motion on' : 'Turn motion off';
  };
  motion.addEventListener('click', () => { root.dataset.motion = motionReduced() ? 'on' : 'paused'; store('portfolio-motion', root.dataset.motion === 'on' ? 'on' : null); syncMotion(); });
  reducedMotion.addEventListener('change', syncMotion);
  syncMotion();

  const menu = document.querySelector<HTMLButtonElement>('#menu')!, nav = document.querySelector<HTMLElement>('#nav')!;
  const toggle = (open: boolean) => { menu.setAttribute('aria-expanded', String(open)); nav.toggleAttribute('data-open', open); };
  menu.addEventListener('click', () => toggle(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => { if ((event.target as HTMLElement).closest('a')) toggle(false); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && nav.hasAttribute('data-open')) { toggle(false); menu.focus(); } });
  document.addEventListener('click', event => { if (!(event.target as HTMLElement).closest('.site-header')) toggle(false); });
}
