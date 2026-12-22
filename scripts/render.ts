import { mkdir, writeFile } from 'node:fs/promises';
import { cases, profile } from '../src/content.ts';
import { casePage } from './pages/case.ts';
import { home } from './pages/home.ts';
import { page } from './pages/layout.ts';
import { notFound } from './pages/not-found.ts';
import { privacy } from './pages/privacy.ts';

async function write(path: string, html: string) {
  if (path) await mkdir(path, { recursive: true });
  await writeFile(`${path ? `${path}/` : ''}index.html`, html);
}

await write('', page({ title: 'Ahmad Nouh, AI engineer: LLM systems, search and Arabic NLP', description: profile.description, path: '/', body: home, home: true }));
for (const [index, c] of cases.entries()) {
  await write(`work/${c.slug}`, page({ title: `${c.name}: ${c.title} | Ahmad Nouh`, description: c.summary, path: `/work/${c.slug}/`, body: casePage(c, cases[(index + 1) % cases.length]) }));
}
await write('privacy', page({ title: 'Privacy | Ahmad Nouh', description: 'How this portfolio handles searches, messages and AI conversations.', path: '/privacy/', body: privacy }));
await writeFile('404.html', page({ title: 'Page not found | Ahmad Nouh', description: 'This address does not exist on Ahmad Nouh’s portfolio.', path: '/', body: notFound, hidden: true }));
console.log(`Rendered home, ${cases.length} case studies, privacy, and the 404 page.`);
