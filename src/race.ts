const SECOND_PER_MINUTE = 1000 / 3;

/** Replays the two MENT pipeline versions side by side, one second for every three minutes. */
export function initRace() {
  for (const figure of document.querySelectorAll<HTMLElement>('[data-race]')) {
    const button = figure.querySelector<HTMLButtonElement>('[data-race-run]')!;
    const bars = [...figure.querySelectorAll<HTMLElement>('i')];
    button.hidden = false; // Only ever plays when asked, so it stays available with reduced motion.
    button.addEventListener('click', async () => {
      button.disabled = true; button.textContent = 'Running…';
      await Promise.allSettled(bars.map(bar => {
        const from = Number(bar.dataset.from), to = Number(bar.dataset.to);
        return bar.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { delay: from * SECOND_PER_MINUTE, duration: (to - from) * SECOND_PER_MINUTE, fill: 'backwards' }).finished;
      }));
      button.disabled = false; button.textContent = 'Run again';
    });
  }
}
