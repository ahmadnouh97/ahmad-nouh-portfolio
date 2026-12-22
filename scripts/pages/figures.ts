import { silaResults } from '../../src/content.ts';
import { ar, h } from './html.ts';

interface Step { name: string; detail: string }
const flow = (steps: Step[], label: string) => `<ol class="flow" aria-label="${h(label)}">${steps.map(s => `<li><strong>${h(s.name)}</strong><span>${h(s.detail)}</span></li>`).join('')}</ol>`;

/** MENT: both versions drawn on one 15-minute axis. "Run both" replays them at 1 second to 3 minutes. */
export const race = `<figure class="figure race" data-race>
<div class="race-group"><p class="race-name">Before <span>about 15 minutes</span></p><div class="race-lane race-before"><i data-from="0" data-to="15"></i><span>One prompt for the whole contact schema, then more LLM calls to merge sources</span></div></div>
<div class="race-group"><p class="race-name">After <span>under 3 minutes</span></p>${['Professional details', 'Personal details', 'Address', 'Other parts of the schema'].map((name, i) => `<div class="race-lane race-after"><i data-from="0" data-to="${[2.3, 1.9, 1.5, 2.1][i]}"></i><span>${name}</span></div>`).join('')}<div class="race-lane race-after race-merge"><i data-from="2.3" data-to="2.8"></i><span>Merge in Python</span></div></div>
<div class="race-axis" aria-hidden="true"><span>0</span><span>5</span><span>10</span><span>15 min</span></div>
<figcaption><button class="button small" type="button" data-race-run hidden>Run both</button><span>Totals are the recorded times. The split inside each run is illustrative.</span></figcaption>
</figure>`;

export const names = `<figure class="figure names"><div class="names-row"><span>Ahmad</span><span>Ahmed</span><span>Ahmet</span>${ar('أحمد')}</div><p class="names-question">One person or four?</p><ul class="names-clues" aria-label="Other evidence used to decide"><li>Job title</li><li>Company</li><li>Experience</li><li>Country</li><li>Other identifiers</li><li>Profile photo</li></ul><figcaption>A name is never enough. The other fields decide whether two records describe the same person.</figcaption></figure>`;

export const stages = `<figure class="figure">${flow([
  { name: 'Plan', detail: 'Choose the search tools and their order' },
  { name: 'Collect', detail: 'Call the tools, gather and aggregate' },
  { name: 'Validate', detail: 'Check the data and learn from misses' },
  { name: 'Rank', detail: 'Evaluate and order the matches' },
], 'Stages of the second enrichment version')}<figcaption>The four stages of the second version.</figcaption></figure>`;

/** Blink: the beta agent and its tool categories. */
export const agent = `<figure class="figure agent"><div class="agent-flag"><p class="agent-flag-name">Behind a feature flag</p>
<div class="agent-core"><strong>LangGraph agent</strong><span>Traced in Langfuse</span></div>
<ul class="agent-tools" aria-label="Tool categories"><li>Booking</li><li>Attendee search</li><li>Location lookup</li><li>Document parsing</li></ul>
<div class="agent-person"><strong>A person in the loop</strong></div></div>
<div class="agent-result"><strong>Flight in the event platform</strong></div>
<figcaption>The beta flight-creation agent. It has five tools in four categories.</figcaption></figure>`;

/** Lableb: what each service does to a word. Examples are illustrative, not customer data. */
export const language = `<figure class="figure language"><table><thead><tr><th scope="col">Service</th><th scope="col">In</th><th scope="col">Out</th><th scope="col">Meaning</th></tr></thead><tbody>${[
  ['Spelling correction', ar('مدرصة'), ar('مدرسة'), 'school, with one wrong letter'],
  ['Stemming', ar('المكتبات'), ar('مكتب'), 'the libraries, cut to its stem'],
  ['Transliteration', '<span>Riyadh</span>', ar('الرياض'), 'a city, typed in English'],
  ['Synonyms', ar('سيارة'), ar('مركبة، عربة'), 'car, vehicle'],
  ['Entity recognition', ar('مؤتمر في دبي'), `${ar('دبي')} <small>place</small>`, 'a conference in Dubai'],
].map(([name, input, output, meaning]) => `<tr><th scope="row">${name}</th><td>${input}</td><td><mark>${output}</mark></td><td>${meaning}</td></tr>`).join('')}</tbody></table><figcaption>Five of the Arabic language tasks I worked on, with made-up examples.</figcaption></figure>`;

export const memoryFlow = `<figure class="figure">${flow([
  { name: 'Save', detail: 'Extract metadata, write an editable summary and tags' },
  { name: 'Search twice', detail: 'Vectors and full text, inside one account' },
  { name: 'Fuse', detail: 'Reciprocal Rank Fusion merges both lists' },
  { name: 'Answer', detail: 'LangGraph tools, streamed text, checked source cards' },
], 'How Second Memory answers a question')}<figcaption>How a saved link becomes an answer.</figcaption></figure>`;

const score = (...ranks: number[]) => ranks.reduce((sum, rank) => sum + 1 / (60 + rank), 0).toFixed(4);
export const fusion = `<figure class="figure fusion"><table><thead><tr><th scope="col">Saved note</th><th scope="col">Vector rank</th><th scope="col">Text rank</th><th scope="col">Fused score</th></tr></thead><tbody>
<tr><th scope="row">Note B</th><td>2</td><td>1</td><td><mark>${score(2, 1)}</mark></td></tr><tr><th scope="row">Note A</th><td>1</td><td>3</td><td>${score(1, 3)}</td></tr><tr><th scope="row">Note C</th><td>3</td><td>not found</td><td>${score(3)}</td></tr></tbody></table>
<figcaption>A worked example. Each list adds 1 / (60 + rank), so a note both searches like beats a note only one of them loves. The <button class="link-button" type="button" data-open-search>search on this site</button> ranks its results the same way.</figcaption></figure>`;

const percent = (n: number, total: number) => (n / total * 100).toFixed(1);
const bar = (n: number, total: number, kind: string) => `<svg class="bar ${kind}" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><rect class="bar-track" width="100" height="6"/><rect class="bar-fill" width="${percent(n, total)}" height="6"/></svg>`;
export const sila = `<figure class="figure sila"><table><thead><tr><th scope="col">Correct answers</th><th scope="col">Base model</th><th scope="col">My fine-tune</th></tr></thead><tbody>${silaResults.map(r => `<tr><th scope="row">${h(r.name)}</th><td><span class="cell-value">${r.base} <small>of ${r.total}</small></span>${bar(r.base, r.total, 'base')}</td><td><span class="cell-value">${r.tuned} <small>of ${r.total}</small></span>${bar(r.tuned, r.total, 'tuned')}</td></tr>`).join('')}</tbody></table><figcaption>One completed run, evaluated on 1 October 2026. Bars show the share of correct answers.</figcaption></figure>`;

export const walkthrough = `<details class="more"><summary>Watch the 48-second walkthrough</summary><div><p>The running app: browsing the library, searching with a paraphrase, then asking the assistant to compare two notes. It uses eight made-up notes, and pauses are trimmed. There is no sound.</p><video controls playsinline preload="none" poster="/projects/second-memory-search.png" width="2048" height="928" aria-label="Second Memory walkthrough: library, search, note details, and assistant with source cards"><source src="/projects/second-memory-walkthrough.mp4" type="video/mp4"><a href="/projects/second-memory-walkthrough.mp4">Download the walkthrough</a></video></div></details>`;
export const shot = (file: string, width: number, height: number, alt: string, caption: string) => `<figure class="shot"><a href="/projects/${file}.png" aria-label="Open full size: ${h(alt)}"><img src="/projects/${file}.png" width="${width}" height="${height}" loading="lazy" alt="${h(alt)}"></a><figcaption>${h(caption)}</figcaption></figure>`;
