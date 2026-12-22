import { cases, certifications, codeExperts, education, languages, otherProjects, plain, profile, skills } from './content.ts';
import type { Doc } from './search.ts';

// Titles and snippets are written for a results list. Facts come from content.ts.
const section = (slug: string, id: string) => {
  const c = cases.find(item => item.slug === slug)!;
  const s = c.sections.find(item => item.id === id);
  if (!s) throw new Error(`Unknown section ${slug}#${id}`);
  return { source: `${c.name}, ${c.period.replace('Personal project, ', 'personal project, ')}`, body: plain(s.paragraphs.join(' ')), href: `/work/${slug}/#${id}` };
};
const from = (slug: string, id: string, title: string, text: string, tools: string): Doc => {
  const { source, body, href } = section(slug, id);
  return { id: `${slug}-${id}`, title, source, text, keywords: `${tools} ${body}`, href };
};
const project = (id: string, title: string, text: string): Doc => {
  const p = otherProjects.find(item => item.id === id)!;
  return { id, title, source: `${p.name}, personal project`, text, keywords: `${p.stack.join(' ')} ${p.description} ${p.result}`, href: `/#${id}` };
};

export const docs: Doc[] = [
  from('ment', 'pipeline', 'Cut a core AI pipeline from ==about 15 minutes to under 3==', 'Split one large extraction prompt into parallel calls and moved merging from the LLM into Python.', 'latency speed performance runtime faster LLM prompt engineering async asyncio parallel Azure OpenAI'),
  from('lableb', 'spam', 'Built a spam classifier in Go that handled ==up to 30,000 requests a day==', 'It filtered ==about 90%== of spam queries while taking care not to block real ones.', 'Go Golang classification microservice backend production NLP'),
  from('ment', 'coverage', 'Raised enrichment coverage by ==about 33%== and first-match accuracy by ==5%==', 'Measured offline on 250 hand-labeled contacts, including people with the same or similar names.', 'entity resolution disambiguation fuzzy matching evaluation agentic workflow Ahmed Ahmet data quality'),
  from('blink', 'recommendations', 'Shipped session recommendations and attendee matchmaking', 'Content-based filtering in Python on PostgreSQL and pgvector, with embeddings cached in Redis.', 'recommendation system recommender FastAPI RabbitMQ embeddings vector CI/CD'),
  from('blink', 'agent', 'Designed a LangGraph agent that creates flights with five tools', 'A person stays in the loop and runs are traced in Langfuse. Evaluated in beta behind a feature flag.', 'AI agents agentic tool calling human-in-the-loop LangChain workflow'),
  from('blink', 'extraction', 'Turned travel PDFs and images into structured data', 'A document workflow with Docling and Gemini 2.5 Flash for flight and hotel details.', 'multimodal document extraction OCR structured outputs'),
  from('blink', 'self-hosting', 'Benchmarked self-hosted Gemma 3 12B on AWS GPUs', 'Time to first token, generation speed, latency, memory and GPU utilization, to judge feasibility.', 'Ollama EC2 G5 inference cloud LLM serving benchmark evaluation TTFT throughput'),
  from('blink', 'backend', 'Built and maintained FastAPI services for an event platform', 'Asynchronous workflows, PostgreSQL-backed APIs, external integrations and multi-tenant refactoring.', 'Python backend REST API microservices architecture'),
  from('ment', 'agents', 'Connected tools, retries and tracing in multi-agent enrichment', 'MCP tools, RabbitMQ retries and Grafana tracing, with separate models for planning and execution.', 'AI agents agentic Model Context Protocol Gemini 2.5 Pro GPT-4.1 tool calling observability'),
  from('ment', 'graph', 'Built a Neo4j graph of people, employers and shared interests', 'Finds shared employers, shared interests and introductions through mutual contacts.', 'knowledge graph graph database Cypher relationships'),
  from('ment', 'services', 'Built Python workers and Django APIs around the AI', 'Celery workers for enrichment and insights, Azure OpenAI services, contact import and export.', 'backend microservices Celery Django REST API'),
  from('lableb', 'search', 'Worked on an Arabic search engine used by websites', 'Built on Apache Solr, with client collections of hundreds of thousands of documents.', 'search engine Solr information retrieval relevance A/B testing click-through rate SaaS microservices'),
  from('lableb', 'spelling', 'Compared n-gram and neural models for Arabic spelling correction', 'KenLM gave comparable results with a better runtime, so I moved to it.', 'spell correction KenLM NLTK language model DVC'),
  from('lableb', 'language-services', 'Trained Arabic language models and built the services around them', 'Entity recognition, part-of-speech tagging, transliteration, synonyms and stemming.', 'NLP NER POS TensorFlow Keras Hugging Face Azure Machine Learning Go Fiber Java Spring Boot Flask'),
  from('second-memory', 'retrieval', 'Hybrid search with vector and full-text results in one ranking', 'PostgreSQL, pgvector and Reciprocal Rank Fusion, with keyword fallback when embeddings fail.', 'RAG retrieval-augmented generation RRF vector database semantic search embeddings'),
  from('second-memory', 'assistant', 'An assistant that can only link to sources it really found', 'LangGraph tools, streamed answers, and source cards checked on the server.', 'RAG retrieval-augmented generation AI agent LangChain Groq SSE streaming hallucination grounding citations'),
  from('second-memory', 'delivery', 'Tested, containerized and deployed on my own server', 'Docker Compose, GitHub Actions, database migrations and a Recall@k and MRR runner.', 'devops CI/CD deployment evaluation VPS'),
  project('sila-4b', 'Fine-tuned Qwen3-4B for Arabic tool calling, and it lost to the base model', 'QLoRA on an 8 GB laptop GPU, judged against pass criteria set in advance.'),
  project('topic-classification', 'Built a tweet classifier with evaluation by class and by slice', 'MLflow training and tuning, Snorkel slices and a Streamlit interface.'),
  project('imdb-search', 'Built a movie search that works by meaning', 'Sentence embeddings in ChromaDB behind a Streamlit interface.'),
  project('onepass', 'Built a face recognition app that runs locally', 'OpenCV with optional MediaPipe and DeepFace, storing everything on the device.'),
  project('this-site', 'Built this site, its search and its AI Twin', 'TypeScript, Cloudflare Pages Functions, and answers checked against evidence before they are shown.'),
  { id: 'earlier', title: 'Built web and mobile apps at Code Experts', source: `Code Experts, ${codeExperts.period}`, text: 'Angular and Ionic apps, an admin panel, and WebSocket chat between drivers and riders.', keywords: `${codeExperts.stack.join(' ')} ${codeExperts.description} JavaScript frontend web developer`, href: '/#background' },
  { id: 'profile', title: 'Ahmad Nouh, AI engineer in Istanbul', source: 'About', text: `About six years in the field. ${profile.availability}.`, keywords: 'Ahmad Nouh about experience years background location remote EMEA available AI engineer machine learning engineer', href: '/#background' },
  { id: 'ai-tools', title: 'Uses AI coding tools daily and writes custom Claude Code Skills', source: 'Background', text: 'Mostly Cursor at MENT, Cursor and Claude Code at Blink, and Claude Code for personal projects.', keywords: 'Claude Code Cursor Codex Skills AI-assisted development', href: '/#background' },
  { id: 'education', title: 'Studied IT Engineering, specializing in artificial intelligence', source: `${education.school}, ${education.period}`, text: 'Bachelor’s degree, followed by TensorFlow and NLP training from DeepLearning.AI.', keywords: `education university degree bachelor ${certifications.join(' ')} certificates training`, href: '/#background' },
  { id: 'languages', title: 'Speaks Arabic, English and Turkish', source: 'Languages', text: `${languages.join('. ')}.`, keywords: 'languages spoken Arabic English Turkish native', href: '/#background' },
  ...skills.map((group, i): Doc => ({ id: `skills-${i}`, title: `Tools: ${group.name}`, source: 'Skills', text: group.note, keywords: [...new Set([...group.work, ...group.personal, ...(group.also ?? [])])].join(' '), href: '/#skills', listing: true })),
  { id: 'contact', title: 'Get in touch', source: profile.email, text: 'Send a message from this page, by email, or on LinkedIn.', keywords: 'contact email hire LinkedIn message interview available CV resume', href: '/#contact' },
];
/** Shown before anyone types: the four entries with the strongest evidence. */
export const startingPoint = docs.slice(0, 4);
