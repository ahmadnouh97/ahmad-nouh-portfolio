import { highlight } from '../../src/search.ts';
import { plain } from '../../src/content.ts';

export const h = (text: string) => plain(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!));
/** Escaped heading that never breaks inside a hyphenated term. */
export const heading = (text: string) => h(text).replace(/\S+-\S+/g, '<span class="nowrap">$&</span>');
export const ar = (text: string) => `<span lang="ar" dir="rtl">${text}</span>`;
/** Escaped copy with ==results== highlighted and Arabic runs marked up for screen readers and fonts. */
export const rich = (text: string) => highlight(text).replace(/[\u0600-\u06ff]+(?: [\u0600-\u06ff]+)*/g, ar);
export const paragraphs = (items: string[]) => items.map(text => `<p>${rich(text)}</p>`).join('');
/** Every technology is a search: it leads to the work where it was used. */
export const tool = (name: string) => `<li><a href="/?q=${encodeURIComponent(name)}" data-query="${h(name)}">${h(name)}</a></li>`;
export const tools = (items: string[], label = 'Technologies') => `<ul class="tools" aria-label="${h(label)}">${items.map(tool).join('')}</ul>`;
export const cv = '/ahmad-nouh-public-cv.pdf';
