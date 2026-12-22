import { createIndex } from './search.ts';
import { docs, startingPoint } from './search-docs.ts';
import { resultRow } from './results.ts';
import { motionReduced } from './preferences.ts';

const SHOWN = 4;

export function initSearch() {
  const form = document.querySelector<HTMLFormElement>('#search-form');
  if (!form) return;
  const search = createIndex(docs);
  const find = <T extends HTMLElement>(id: string) => document.querySelector<T>(`#${id}`)!;
  const input = find<HTMLInputElement>('q'), list = find('results'), status = find('search-status'), more = find<HTMLButtonElement>('more-results'), explain = find<HTMLButtonElement>('explain'), explanation = find('explanation'), askTwin = find<HTMLButtonElement>('ask-twin');
  const examples = [...document.querySelectorAll<HTMLButtonElement>('.examples button')];
  let expanded = false, current = '';
  explain.hidden = false;

  function show(query: string) {
    query = query.trim();
    const { hits, stems, readAs } = search(query);
    const before = new Map([...list.children].map(row => [(row as HTMLElement).dataset.id, row.getBoundingClientRect().top]));
    const visible = expanded ? hits : hits.slice(0, SHOWN);
    const idle = !stems.size; // Nothing typed yet, or only words like "the".
    list.innerHTML = !idle ? visible.map(hit => resultRow(hit.doc, stems, hit)).join('') : startingPoint.map(doc => resultRow(doc)).join('');
    list.classList.add('queried');
    more.hidden = hits.length <= SHOWN || expanded;
    more.textContent = `Show all ${hits.length} results`;
    const count = `${hits.length} ${hits.length === 1 ? 'result' : 'results'}`;
    status.textContent = idle ? 'Four places to start'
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
    history.replaceState(null, '', url);
  }
  function run(query: string) { expanded = false; input.value = query; show(query); remember(); }

  input.addEventListener('input', () => { expanded = false; show(input.value); });
  input.addEventListener('change', remember);
  form.addEventListener('submit', event => { event.preventDefault(); remember(); list.querySelector<HTMLAnchorElement>('a')?.focus(); });
  more.addEventListener('click', () => { expanded = true; const next = list.children.length; show(current); list.children[next]?.querySelector('a')?.focus(); });
  explain.addEventListener('click', () => {
    const open = explain.getAttribute('aria-expanded') !== 'true';
    explain.setAttribute('aria-expanded', String(open)); explanation.hidden = !open; list.classList.toggle('explained', open);
    explain.textContent = open ? 'Hide the ranking' : 'How is this ranked?';
    if (open && !current) run('latency');
  });
  document.addEventListener('click', event => {
    const trigger = (event.target as HTMLElement).closest<HTMLElement>('[data-query]');
    if (!trigger || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    run(trigger.getAttribute('aria-pressed') === 'true' ? '' : trigger.dataset.query!);
    if (trigger.tagName === 'A') { find('search').scrollIntoView(); input.focus({ preventScroll: true }); }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || (event.target as HTMLElement).closest('input, textarea, dialog')) return;
    event.preventDefault(); find('search').scrollIntoView(); input.focus({ preventScroll: true });
  });

  const initial = new URLSearchParams(location.search).get('q')?.slice(0, 120);
  if (initial) { run(initial); if (!location.hash) find('search').scrollIntoView({ behavior: 'instant' }); }
}
