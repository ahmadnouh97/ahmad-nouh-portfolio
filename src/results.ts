import { highlight } from './search.ts';
import type { Doc, Hit } from './search.ts';

const ordinal = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
const rank = (hit: Hit) => `<span class="hit-rank"><span>${hit.words ? `${ordinal(hit.words)} by words` : 'No word match'}</span><span>${hit.characters ? `${ordinal(hit.characters)} by spelling` : 'No spelling match'}</span><span>${hit.score.toFixed(4)} combined</span></span>`;

/** One search result. Rendered at build time for the starting list and in the browser for every query. */
export const resultRow = (doc: Doc, stems?: Set<string>, hit?: Hit) => `<li class="hit" data-id="${doc.id}"><a href="${doc.href}"><span class="hit-title">${highlight(doc.title, stems)}</span><span class="hit-text">${highlight(doc.text, stems)}</span><span class="hit-source">${highlight(doc.source, stems ?? new Set())}</span>${hit ? rank(hit) : ''}</a></li>`;
