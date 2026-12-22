import type { Case } from '../../src/content.ts';
import { agent, fusion, language, memoryFlow, names, race, shot, stages, walkthrough } from './figures.ts';
import { h, heading, paragraphs, rich, tools } from './html.ts';

// Figures sit after the section they explain.
const figures: Record<string, string> = {
  'blink-agent': agent, 'ment-pipeline': race, 'ment-coverage': stages + names, 'lableb-language-services': language,
  'second-memory-retrieval': fusion,
  'second-memory-assistant': shot('second-memory-chat', 1280, 720, 'Second Memory comparing two saved notes, with cards for the notes it used', 'An answer with the saved notes it came from. The notes are made-up samples.') + walkthrough,
};

export const casePage = (c: Case, next: Case) => `<article class="case wrap"><a class="back" href="/#${c.source ? 'projects' : 'work'}">All ${c.source ? 'projects' : 'work'}</a>
<header class="case-head"><h1>${heading(c.title)}</h1><dl class="facts"><div><dt>${c.source ? 'Project' : 'Company'}</dt><dd>${h(c.name)}</dd></div><div><dt>Role</dt><dd>${h(c.role)}</dd></div><div><dt>When</dt><dd>${h(c.period)}</dd></div><div><dt>Where</dt><dd>${h(c.location)}${c.headquarters ? `, for a company in ${h(c.headquarters)}` : ''}</dd></div>${c.source ? `<div><dt>Code</dt><dd><a href="${c.source}">GitHub repository</a></dd></div>` : ''}</dl></header>
<div class="case-summary"><p class="lede">${h(c.intro)}</p><ul class="points">${c.highlights.map(text => `<li>${rich(text)}</li>`).join('')}</ul></div>${c.slug === 'second-memory' ? memoryFlow : ''}
${c.sections.map(s => `<section class="case-section" id="${s.id}"><h2>${heading(s.title)}</h2><div class="prose">${paragraphs(s.paragraphs)}</div>${figures[`${c.slug}-${s.id}`] ?? ''}</section>`).join('')}
${c.stack.length ? `<section class="case-section case-tools"><h2>Built with</h2>${tools(c.stack)}</section>` : ''}
<nav class="case-end" aria-label="Continue"><button class="button quiet" type="button" data-open-twin data-context="Tell me more about Ahmad’s work on ${h(c.name)}.">Ask the AI Twin about ${h(c.name)}</button><a href="/work/${next.slug}/"><span>Next</span><strong>${h(next.name)}: ${h(next.title)}</strong></a></nav></article>`;
