import { cases, certifications, codeExperts, education, languages, otherProjects, profile as p, proof, silaResults, skills, timeline } from '../../src/content.ts';
import type { Case } from '../../src/content.ts';
import { recruiterPrompts } from '../../src/chat-knowledge.ts';
import { agent, language, race, shot, sila, walkthrough } from './figures.ts';
import { cv, h, heading, paragraphs, rich, tools } from './html.ts';

const hero = `<section class="hero wrap"><div class="hero-top"><div class="hero-copy"><h1>${h(p.headline)}</h1><p class="lede">${h(p.intro)}</p><div class="hero-actions"><a class="button" href="${cv}">Read my CV</a><button class="button quiet" type="button" data-open-twin>Ask my AI Twin</button></div></div><div class="portrait"><img src="/ahmad-nouh-cutout.webp" width="720" height="684" alt="Ahmad Nouh" fetchpriority="high"></div></div>
<ul class="proof" aria-label="Measured results">${proof.map(item => `<li><a href="${item.href}"><strong>${h(item.value)}</strong><span>${h(item.text)}</span></a></li>`).join('')}</ul></section>`;

const figures: Partial<Record<Case['slug'], string>> = { blink: agent, ment: race, lableb: language };
const role = (c: Case) => {
  const [lead, ...rest] = c.highlights;
  return `<article class="role" id="role-${c.slug}" aria-labelledby="${c.slug}-name"><div class="role-body"><h3 id="${c.slug}-name"><a href="/work/${c.slug}/">${h(c.name)}</a></h3><p class="role-meta">${h(c.role)}, ${h(c.period)}</p><p class="role-lead">${rich(lead)}</p><ul class="points">${rest.slice(0, 2).map(text => `<li>${rich(text)}</li>`).join('')}</ul><a class="read-on" href="/work/${c.slug}/">Read the ${h(c.name)} case study</a></div>${figures[c.slug] ?? ''}</article>`;
};
const work = `<section class="wrap section" id="work" aria-labelledby="work-title"><div class="section-head"><h2 id="work-title">Work</h2><p>Three remote AI engineering roles since 2020. Highlighted numbers are measured results.</p></div>${cases.slice(0, 3).map(role).join('')}</section>`;

const memory = cases[3];
const [silaProject, topic, ...smaller] = otherProjects;
const source = (url: string) => `<a class="read-on" href="${url}">Source code</a>`;
const projects = `<section class="wrap section" id="projects" aria-labelledby="projects-title"><div class="section-head"><h2 id="projects-title">Projects</h2><p>Things I built on my own time. The source is on GitHub.</p></div>
<article class="project" id="second-memory"><div><h3><a href="/work/second-memory/">${h(memory.name)}</a></h3><p class="role-lead">${h(memory.title)}</p><p>${h(memory.summary)}</p><ul class="points">${memory.highlights.slice(0, 3).map(text => `<li>${rich(text)}</li>`).join('')}</ul><p class="links"><a class="read-on" href="/work/second-memory/">Read the case study</a>${source(memory.source!)}</p></div><div>${shot('second-memory-search', 1280, 720, 'Second Memory finding notes about slow Python APIs from a question that shares almost no words with them', 'Searching by meaning. The notes are made-up samples.')}${walkthrough}</div></article>
<article class="project" id="${silaProject.id}"><div><h3>${h(silaProject.name)}</h3><p class="role-lead">${h(silaProject.title)}</p><p>${h(silaProject.description)}</p><p>${h(silaProject.result)}</p><details class="more"><summary>What went wrong, and how it was tested</summary><p>${h(silaProject.detail)}</p></details>${tools(silaProject.stack)}${source(silaProject.url)}</div>${sila}</article>
<article class="project" id="${topic.id}"><div><h3>${h(topic.name)}</h3><p class="role-lead">${h(topic.title)}</p><p>${h(topic.description)}</p><p>${h(topic.result)}</p>${tools(topic.stack)}${source(topic.url)}</div>${shot('topic-inference', 1035, 779, 'Topic Classification labelling a tweet about sports as sports and gaming', 'A live prediction on a tweet with emojis.')}</article>
<div class="smaller">${smaller.map(item => `<article id="${item.id}"><h3>${h(item.name)}</h3><p>${h(item.description)}</p>${tools(item.stack)}${source(item.url)}</article>`).join('')}</div></section>`;

const SHOWN = 6; // Tools per area before the full list, which stays folded.
const skillSection = `<section class="wrap section" id="skills" aria-labelledby="skills-title"><div class="section-head"><h2 id="skills-title">Skills</h2><p>Main tools from my jobs. Select one to search my work for it.</p></div>
<ul class="skills">${skills.slice(0, 5).map(s => `<li><div><h3>${h(s.name)}</h3><p>${h(s.note)}</p></div>${tools(s.work.slice(0, SHOWN), `${s.name}, main tools`)}</li>`).join('')}</ul>
<details class="more" id="all-skills"><summary>Everything I have used, at work and in my own projects</summary><div class="skill-table" role="table" aria-label="All skills"><div class="skill-row skill-head" role="row"><span role="columnheader">Area</span><span role="columnheader">At work</span><span role="columnheader">In my own projects</span></div>${skills.map(s => `<div class="skill-row" role="row"><h4 role="rowheader">${h(s.name)}</h4><div role="cell"><p class="skill-label" aria-hidden="true">At work</p>${tools(s.work, 'At work')}</div><div role="cell"><p class="skill-label" aria-hidden="true">In my own projects</p>${tools(s.personal, 'In my own projects')}${s.also ? `<p class="also">I have also worked with ${s.also.map(h).join(' and ')}.</p>` : ''}</div></div>`).join('')}</div></details></section>`;

const background = `<section class="wrap section" id="background" aria-labelledby="background-title"><div class="section-head"><h2 id="background-title">Background</h2></div><div class="background"><div class="about">${paragraphs([p.about, p.style, p.tooling])}</div><div class="record"><ol class="timeline" aria-label="Employment">${timeline.map(t => `<li><span class="timeline-period">${h(t.period)}</span><span>${t.href ? `<a href="${t.href}">${h(t.company)}</a>` : `<strong>${h(t.company)}</strong>`}<span class="timeline-role">${h([t.role, t.place].filter(Boolean).join(', '))}</span>${t.company === 'Code Experts' ? `<span class="timeline-note">${h(codeExperts.description)}</span>` : ''}</span></li>`).join('')}</ol></div>
<dl class="credentials"><div><dt>Education</dt><dd>${h(education.degree)}<br>${h(education.school)}, ${h(education.period)}</dd></div><div><dt>Languages</dt>${languages.map(l => `<dd>${h(l)}</dd>`).join('')}</div><div><dt>Training and certificates</dt>${certifications.map(c => `<dd>${h(c)}</dd>`).join('')}</div></dl></div></section>`;

const twin = `<section class="wrap twin-section" aria-labelledby="twin-section-title"><div><h2 id="twin-section-title">Ask my AI Twin</h2><p>It answers from the same facts as this site, in whatever language you ask. A second pass checks every answer before you see it.</p></div><div class="twin-questions">${recruiterPrompts.map(([, question]) => `<button type="button" data-open-twin data-context="${h(question)}">${h(question)}</button>`).join('')}</div></section>`;

if (silaResults.length !== 3) throw new Error('Review the SILA copy when its results change.');
export const home = hero + work + projects + skillSection + background + twin;
