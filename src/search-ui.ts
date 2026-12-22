import { createIndex } from './search.ts';
import { docs } from './search-docs.ts';
import { resultRow } from './results.ts';
import { motionReduced } from './preferences.ts';

const SHOWN = 4;

/** The search dialog, on every page. The header button, the / key, any skill, and a ?q= address open it. */
export function initSearch() {
  const search = createIndex(docs);
  const find = <T extends HTMLElement>(id: string) => document.querySelector<T>(`#${id}`)!;
  const dialog = find<HTMLDialogElement>('site-search'), input = find<HTMLInputElement>('search-input'), list = find('results'), status = find('search-status'), more = find<HTMLButtonElement>('more-results'), explain = find<HTMLButtonElement>('explain'), explanation = find('explanation'), askTwin = find<HTMLButtonElement>('ask-twin');
  const examples = [...dialog.querySelectorAll<HTMLButtonElement>('.examples button')];
  let expanded = false, current = '';

  function show(query: string) {
    query = query.trim();
    const { hits, stems, readAs } = search(query);
    const before = new Map([...list.children].map(row => [(row as HTMLElement).dataset.id, row.getBoundingClientRect().top]));
    const idle = !stems.size; // Nothing typed yet, or only words like "the".
    list.innerHTML = (expanded ? hits : hits.slice(0, SHOWN)).map(hit => resultRow(hit.doc, stems, hit)).join('');
    more.hidden = hits.length <= SHOWN || expanded;
    more.textContent = `Show all ${hits.length} results`;
    const count = `${hits.length} ${hits.length === 1 ? 'result' : 'results'}`;
    status.textContent = idle ? ''
      : !hits.length ? `Nothing on “${query}”. Either I have not done it, or I have not written about it here.`
      : readAs ? `${count}, reading “${readAs.typed}” as “${readAs.used}”` : `${count} for “${query}”`;
    examples.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.query === query)));
    if (query) askTwin.dataset.context = query; else delete askTwin.dataset.context;
    current = query;
    if (motionReduced()) return;
    // Let people see entries change rank instead of swapping text under them.
    for (const row of list.children as HTMLCollectionOf<HTMLElement>) {
      const from = before.get(row.dataset.id), options = { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' };
      const shift = from === undefined ? 0 : from - row.getBoundingClientRect().top;
      if (from === undefined) row.animate([{ opacity: 0 }, { opacity: 1 }], options);
      else if (shift) row.animate([{ transform: `translateY(${shift}px)` }, { transform: 'none' }], options);
    }
  }
  function remember() {
    const url = new URL(location.href);
    if (current) url.searchParams.set('q', current); else url.searchParams.delete('q');
    history.replaceState(history.state, '', url);
  }
  function run(query: string) { expanded = false; input.value = query; show(query); remember(); }
  function open(query = '') {
    if (!dialog.open) dialog.showModal();
    run(query);
    // With a query the answer is already there, so a phone keyboard should not cover it.
    if (query) dialog.focus({ preventScroll: true }); else input.focus({ preventScroll: true });
  }

  input.addEventListener('input', () => { expanded = false; show(input.value); });
  input.addEventListener('change', remember);
  find('search-form').addEventListener('submit', event => { event.preventDefault(); remember(); list.querySelector<HTMLAnchorElement>('a')?.focus(); });
  more.addEventListener('click', () => { expanded = true; const next = list.children.length; show(current); list.children[next]?.querySelector('a')?.focus(); });
  explain.addEventListener('click', () => {
    const opening = explain.getAttribute('aria-expanded') !== 'true';
    explain.setAttribute('aria-expanded', String(opening)); explanation.hidden = !opening; list.classList.toggle('explained', opening);
    explain.textContent = opening ? 'Hide the ranking' : 'How is this ranked?';
    if (opening && !current) run('latency');
  });
  find('close-search').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => run(''));
  // Capture runs first, so the Twin does not open on top of this dialog.
  askTwin.addEventListener('click', () => dialog.close(), { capture: true });
  dialog.addEventListener('click', event => {
    const link = (event.target as HTMLElement).closest('a');
    // A result on another page keeps ?q= in this address, so Back returns to the results.
    if (event.target === dialog || (link && link.pathname === location.pathname && !event.ctrlKey && !event.metaKey && !event.shiftKey)) { dialog.close(); run(''); }
  });
  document.addEventListener('click', event => {
    const target = event.target as HTMLElement;
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (target.closest('[data-open-search]')) return open();
    const trigger = target.closest<HTMLElement>('[data-query]');
    if (!trigger) return;
    event.preventDefault();
    if (trigger.getAttribute('aria-pressed') === 'true') run(''); else open(trigger.dataset.query!);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || (event.target as HTMLElement).closest('input, textarea, dialog')) return;
    event.preventDefault(); open();
  });

  const initial = new URLSearchParams(location.search).get('q')?.slice(0, 120);
  if (initial) open(initial);
}
