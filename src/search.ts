// Hybrid search over the portfolio. Runs entirely in the browser.
// Two rankers score every entry: BM25 over word stems, and character-trigram similarity
// for spelling variants. Reciprocal Rank Fusion merges the two ranked lists.

export interface Doc { id: string; title: string; source: string; text: string; keywords: string; href: string; /** A list of tools rather than a piece of work; ranked after evidence. */ listing?: boolean }
export interface Hit { doc: Doc; score: number; words?: number; characters?: number }
export interface Result { hits: Hit[]; stems: Set<string>; readAs?: { typed: string; used: string } }

export const RRF_K = 60;
const K1 = 1.2, B = 0.75, MIN_SIMILARITY = 0.45, ALIAS_WEIGHT = 0.5;
// Without a single matching word, spelling alone has to be convincing: "recommend" is not "recognize".
const MIN_SIMILARITY_ALONE = 0.6;

/** Lowercase, drop accents and Arabic diacritics, and unify Arabic letters people type interchangeably. */
export const normalize = (text: string) => text.normalize('NFKD').replace(/[\p{M}\u0640]/gu, '').toLowerCase()
  .replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ı/g, 'i');
export const tokenize = (text: string): string[] => normalize(text).match(/[\p{L}\p{N}]+(?:[.+#][\p{L}\p{N}+#]+)*/gu) ?? [];

/** Light suffix stripping: enough to join "ranking" and "ranks", or المكتبات and مكتبه. */
export function stem(token: string): string {
  if (/[\u0600-\u06ff]/.test(token)) {
    let word = token.replace(/^(?:وال|بال|كال|فال|لل|ال)(?=.{3})/, '');
    for (const suffix of ['ات', 'ون', 'ين', 'يه', 'ه', 'ي']) if (word.endsWith(suffix) && word.length - suffix.length >= 3) { word = word.slice(0, -suffix.length); break; }
    return word;
  }
  if (token.length < 4 || /\d/.test(token)) return token;
  if (token.startsWith('engineer')) return 'engineer'; // Not a search engine.
  const word = token.replace(/(?:ations?|ating|ated|ates?|ators?|ive)$/, 'at').replace(/ies$/, 'y').replace(/(?:ing|ers?|ed|es|s)$/, '');
  return (word.length >= 3 ? word : token).replace(/(.)\1$/, '$1').replace(/e$/, '');
}

const stopwords = new Set('a an and any are as at be been by can did do does for from had has have he her him his how i in into is it its me my of on or our she that the their them they this to us was we were what when where which who why will with you your'.split(' ').map(stem));
// Nearly every entry matches these, so they only count when nothing more specific was typed.
const vague = new Set('work build built ahmad nouh'.split(' ').map(stem));

// Query expansion for the vocabulary recruiters and engineers actually type, in English and Arabic.
const aliases: Record<string, string> = {
  ai: 'llm agent', ml: 'machine learning', llms: 'llm', genai: 'llm agent', gpt: 'llm gpt-4.1 openai', rag: 'retrieval hybrid', nlp: 'arabic language', k8s: 'kubernetes',
  golang: 'go', js: 'javascript', ts: 'typescript', postgres: 'postgresql', vectordb: 'vector pgvector milvus chromadb', vector: 'pgvector embeddings', graphrag: 'graph neo4j',
  latency: 'faster runtime minutes', speed: 'faster runtime minutes', performance: 'faster runtime minutes', slow: 'faster runtime minutes', optimization: 'faster runtime minutes', optimize: 'faster runtime minutes',
  recommender: 'recommendations matchmaking', personalization: 'recommendations', matching: 'matchmaking names', ocr: 'pdf images extraction', pdf: 'documents extraction', parsing: 'extraction documents',
  finetuning: 'fine-tune qlora', finetune: 'fine-tune qlora', lora: 'qlora fine-tune', evaluation: 'measured offline benchmark', metrics: 'measured offline benchmark', results: 'minutes requests coverage',
  hire: 'contact email', email: 'contact', resume: 'cv', degree: 'education university', study: 'education university', certificates: 'education training', languages: 'arabic english turkish', location: 'istanbul remote',
  frontend: 'angular flutter interfaces', mobile: 'flutter ionic', devops: 'docker deployment ci/cd', cloud: 'aws azure cloudflare', monitoring: 'tracing grafana dashboard', observability: 'tracing langfuse grafana',
  بحث: 'search arabic', محرك: 'search arabic', توصيات: 'recommendations', توصيه: 'recommendations', وكيل: 'agent', وكلاء: 'agent', ذكاء: 'llm agent', اصطناعي: 'llm agent', عربي: 'arabic', عربيه: 'arabic', لغه: 'arabic language', لغات: 'arabic english turkish',
  مزعج: 'spam', سبام: 'spam', تصحيح: 'spelling correction', املائي: 'spelling correction', نموذج: 'model', نماذج: 'model', خبره: 'experience', دراسه: 'education university', تعليم: 'education university', جامعه: 'education university', تواصل: 'contact email', سيره: 'cv', مشاريع: 'project', صور: 'images', وجه: 'face', وجوه: 'face',
};
const aliasIndex = new Map(Object.entries(aliases).map(([key, value]) => [stem(normalize(key)), tokenize(value).map(stem)]));
// The same name, spelled the way different languages and keyboards spell it.
const names = new Map([['ahmed', 'ahmad'], ['ahmet', 'ahmad'], ['احمد', 'ahmad'], ['nuh', 'nouh'], ['nooh', 'nouh'], ['نوح', 'nouh']]);

const trigrams = (word: string) => { const padded = `  ${word} `; return new Set(Array.from({ length: padded.length - 2 }, (_, i) => padded.slice(i, i + 3))); };
const count = (items: string[], into = new Map<string, number>(), weight = 1) => { for (const item of items) into.set(item, (into.get(item) ?? 0) + weight); return into; };
const dice = (a: Set<string>, b: Set<string>) => { let shared = 0; for (const gram of a) if (b.has(gram)) shared++; return 2 * shared / (a.size + b.size); };

export function createIndex(docs: Doc[]) {
  const vocabulary = new Map<string, Set<string>>();
  const entries = docs.map(doc => {
    const fields: [string[], number, number][] = [[tokenize(`${doc.title} ${doc.source}`), 3, 1], [tokenize(doc.keywords), 2, 0.9], [tokenize(doc.text), 1, 0.95]];
    const terms = new Map<string, number>(), spellings = new Map<string, number>();
    for (const [words, weight, closeness] of fields) {
      count(words.map(stem), terms, weight);
      for (const word of words) {
        if (!vocabulary.has(word)) vocabulary.set(word, trigrams(word));
        spellings.set(word, Math.max(spellings.get(word) ?? 0, closeness));
      }
    }
    return { doc, terms, spellings, length: [...terms.values()].reduce((a, b) => a + b, 0) };
  });
  const average = entries.reduce((sum, e) => sum + e.length, 0) / entries.length;
  const frequency = count(entries.flatMap(e => [...e.terms.keys()]));
  const idf = (term: string) => Math.log(1 + (entries.length - (frequency.get(term) ?? 0) + 0.5) / ((frequency.get(term) ?? 0) + 0.5));
  const closest = (word: string) => { const grams = trigrams(word); return new Map([...vocabulary].map(([v, owned]) => [v, dice(grams, owned)])); };

  return function search(query: string): Result {
    let typed = tokenize(query);
    const weights = new Map<string, number>(), used: string[] = [];
    let readAs: Result['readAs'];
    typed = typed.filter(token => !stopwords.has(stem(token)));
    // "Ahmad" says nothing in "What did Ahmad build?", but it is the whole question on its own.
    const specific = typed.filter(token => !vague.has(stem(names.get(token) ?? token)));
    if (specific.length) typed = specific;
    typed.forEach((token, position) => {
      let word = names.get(token) ?? token;
      let root = stem(word);
      const expansion = aliasIndex.get(root);
      const add = (term: string, weight: number) => weights.set(term, Math.max(weights.get(term) ?? 0, weight));
      if (!frequency.has(root) && !expansion) {
        // The last word may still be in progress, so complete it before trying to correct it.
        const completions = position === typed.length - 1 && word.length >= 2 ? [...vocabulary.keys()].filter(v => v.startsWith(word)) : [];
        if (completions.length) { completions.forEach(v => add(stem(v), 0.8)); used.push(...completions.slice(0, 3)); return; }
        const nearest = word.length >= 4 ? [...closest(word)].sort((a, b) => b[1] - a[1])[0] : undefined;
        if (nearest && nearest[1] >= 0.5) { word = nearest[0]; root = stem(word); }
      }
      if (word !== token) readAs = { typed: query.split(/\s+/).find(raw => tokenize(raw).includes(token)) ?? token, used: word === 'ahmad' ? 'Ahmad' : word === 'nouh' ? 'Nouh' : word };
      add(root, 1);
      if (frequency.has(root) || !expansion) used.push(word); else used.push(...expansion);
      expansion?.forEach(term => add(term, ALIAS_WEIGHT));
    });
    if (!weights.size) return { hits: [], stems: new Set() };

    const words = entries.map(({ terms, length }, i) => ({ i, score: [...weights].reduce((sum, [term, weight]) => {
      const tf = terms.get(term) ?? 0;
      return tf ? sum + weight * idf(term) * tf * (K1 + 1) / (tf + K1 * (1 - B + B * length / average)) : sum;
    }, 0) })).filter(e => e.score > 0).sort((a, b) => b.score - a.score);

    const matched = new Set(words.map(e => e.i));

    // How closely is each query word spelled to its best match in the entry?
    const spelled = [...new Set(used)].map(word => ({ near: closest(word), weight: idf(stem(word)), floor: word.length < 5 ? 0.8 : 0 }));
    const total = spelled.reduce((sum, { weight }) => sum + weight, 0);
    const characters = entries.map(({ spellings }, i) => ({ i, score: spelled.reduce((sum, { near, weight, floor }) => {
      let best = 0;
      for (const [word, closeness] of spellings) best = Math.max(best, near.get(word)! * closeness);
      return best < floor ? sum : sum + weight * best; // Short words match too much by accident.
    }, 0) / total })).filter(e => e.score >= (matched.has(e.i) ? MIN_SIMILARITY : MIN_SIMILARITY_ALONE)).sort((a, b) => b.score - a.score);

    const fused = new Map<number, Hit>();
    const merge = (list: { i: number }[], ranker: 'words' | 'characters') => list.forEach(({ i }, index) => {
      const hit = fused.get(i) ?? { doc: entries[i].doc, score: 0 };
      hit.score += 1 / (RRF_K + index + 1); hit[ranker] = index + 1; fused.set(i, hit);
    });
    merge(words, 'words'); merge(characters, 'characters');
    return { hits: [...fused.values()].sort((a, b) => Number(a.doc.listing ?? false) - Number(b.doc.listing ?? false) || b.score - a.score), stems: new Set(weights.keys()), readAs };
  };
}

const escape = (text: string) => text.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!));
/** Escape text for HTML and highlight either the ==measured results== or the words that match a query. */
export function highlight(text: string, stems?: Set<string>): string {
  // Short results such as "about 33%" stay on one line.
  if (!stems) return escape(text).replace(/==(.+?)==/g, (_, result: string) => `<mark${result.length < 14 ? ' class="nowrap"' : ''}>${result}</mark>`);
  return text.replaceAll('==', '').split(/([\p{L}\p{N}]+(?:[.+#][\p{L}\p{N}+#]+)*)/u).map((part, i) => i % 2 && stems.has(stem(normalize(part))) ? `<mark>${escape(part)}</mark>` : escape(part)).join('');
}
