// Public subset of my_resume_knowledge_base.md, reviewed 22 December 2026.
// Keep the private source outside this repository. Pages, site search, and the AI Twin share these facts.
//
// ==text== marks a measured result; pages render it with the highlighter, everything else strips it.
// `scope` holds measurement limits the Twin needs to answer precisely. Pages do not print it.

export interface Section { id: string; title: string; label: string; paragraphs: string[]; scope: string }
export interface Case {
  slug: 'blink' | 'ment' | 'lableb' | 'second-memory'; name: string; period: string; role: string; location: string; headquarters: string;
  category: string; title: string; summary: string; intro: string; highlights: string[]; stack: string[]; source?: string; sections: Section[];
}

export const plain = (text: string) => text.replaceAll('==', '');

export const profile = {
  name: 'Ahmad Nouh', role: 'AI Engineer', location: 'Istanbul, Turkey',
  headline: 'I build search, LLM and agent systems, and the backends that run them.',
  intro: 'AI engineer in Istanbul with about six years in the field. I started with Arabic search and NLP, and since 2023 most of my work has been LLM pipelines, agents and the Python services around them.',
  description: 'Ahmad Nouh is an AI engineer in Istanbul working on LLM pipelines, AI agents, search and recommendations, Arabic NLP, and Python backends.',
  availability: 'Open to AI engineering roles across EMEA', email: 'ahmadnouh428@gmail.com',
  github: 'https://github.com/ahmadnouh97', linkedin: 'https://www.linkedin.com/in/ahmad-nouh/',
  about: 'I studied artificial intelligence at Damascus University and began my career building web and mobile apps. In 2020 I joined Lableb as an AI engineering intern and stayed for more than three years of Arabic NLP and search. At MENT and Blink the work moved to LLM pipelines, agents and recommendations, along with the APIs, workers and data stores underneath.',
  style: 'I do my best work with a clear outcome, ownership of the technical decisions, and time to go deep. I like to compare options with numbers before choosing one, and I write down what the numbers do not show.',
  tooling: 'I use AI coding tools every day: mostly Cursor at MENT, Cursor and Claude Code at Blink, and Claude Code for my own projects now. I also write custom Claude Code Skills for my personal workflows.',
};

export const cases: Case[] = [
  {
    slug: 'blink', name: 'Blink', period: 'Nov 2025 to Jul 2026',
    role: 'AI Engineer', location: 'Remote', headquarters: 'Falls Church, Virginia, US',
    category: 'Event-management platform',
    title: 'Recommendations and a flight-creation agent for an event platform',
    summary: 'Session and attendee recommendations, a beta LangGraph agent for creating flights, and structured extraction from travel documents.',
    intro: 'Blink runs an event-management platform that covers sessions, attendee networking, flights and hotel reservations. I worked on its recommendations, a beta agent for creating flights, and the extraction of travel documents, along with the Python services they depend on.',
    highlights: [
      'Helped design, and implemented, session recommendations and attendee matchmaking with content-based filtering, and shipped them through staged releases.',
      'Designed and evaluated a LangGraph flight-creation agent with five tools and a person in the loop. It stayed in beta behind a feature flag.',
      'Turned flight and hotel PDFs and images into structured data with Docling and Gemini 2.5 Flash.',
      'Benchmarked self-hosted Gemma 3 12B on AWS GPU instances to judge whether running our own model was feasible.',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'pgvector', 'Redis', 'RabbitMQ', 'LangGraph', 'Langfuse', 'Docling', 'Gemini 2.5 Flash', 'AWS EC2 G5', 'Ollama'],
    sections: [
      {
        id: 'recommendations', title: 'Who to meet and what to attend', label: 'Shipped recommendations',
        paragraphs: [
          'I helped design, and implemented, two features for event attendees: session recommendations and matchmaking with other attendees. Both use content-based filtering.',
          'The services are Python and FastAPI on PostgreSQL with pgvector. I cached session-category and attendee embeddings in Redis to cut repeated computation, and connected both features to the rest of the platform through RabbitMQ. They went out with automated tests, CI/CD and staged releases.',
        ],
        scope: 'These recommendations are separate from the beta agent. No recommendation uplift, click-through rate, ranking benchmark, user count, or quantified caching gain is recorded. Collaborative filtering or a specific ranking model is not documented.',
      },
      {
        id: 'agent', title: 'A flight-creation agent, kept in beta', label: 'Beta, behind a feature flag',
        paragraphs: [
          'Creating flights for an event touches bookings, attendees, places and documents. I designed and evaluated a LangGraph agent that handles this with five tools, covering booking, attendee search, location lookup and document parsing.',
          'A person stays in the loop, and runs are traced in Langfuse. The workflow sat behind a feature flag for beta evaluation. It was not a general release.',
        ],
        scope: 'The exact names of the five tools, the human-in-the-loop mechanism, checkpointing, and persistence are not documented; the records name four tool categories. The agent creates flights inside the event platform; it is not documented as buying airline tickets autonomously. No task-success rate or business impact is recorded.',
      },
      {
        id: 'extraction', title: 'Structured data from travel documents', label: 'Document extraction',
        paragraphs: [
          'Flight and hotel details arrive as PDFs and images. I built a document workflow with Docling and Gemini 2.5 Flash that extracts them into structured data for the platform to use.',
        ],
        scope: 'The exact fields, schema, validation, and extraction quality are not documented.',
      },
      {
        id: 'self-hosting', title: 'Should we host the model ourselves?', label: 'Feasibility study',
        paragraphs: [
          'To answer that with measurements, I served Gemma 3 12B through Ollama on AWS EC2 G5 GPU instances and recorded time to first token, generation speed, end-to-end latency, memory use and GPU utilization. This was a feasibility study, not a production rollout.',
        ],
        scope: 'No numeric benchmark results, cost saving, production traffic, or final hosting decision is documented.',
      },
      {
        id: 'backend', title: 'The services around the features', label: 'Backend',
        paragraphs: [
          'I built and maintained FastAPI services, asynchronous workflows, PostgreSQL-backed APIs and external integrations. I also contributed to a refactoring intended to simplify the backend and support multiple tenants better, working with product, frontend, mobile, QA and backend colleagues.',
        ],
        scope: 'The refactoring was a contribution alongside colleagues, with no measured gain and no claim of sole architecture ownership. Ahmad used Cursor and Claude Code at Blink for code, tests, documentation, and reports.',
      },
    ],
  },
  {
    slug: 'ment', name: 'MENT', period: 'Oct 2023 to Oct 2025',
    role: 'AI Engineer', location: 'Remote', headquarters: 'Falls Church, Virginia, US',
    category: 'Privacy-first network intelligence',
    title: 'Contact enrichment that runs faster and fills in more of the profile',
    summary: 'A pipeline cut from about 15 minutes to under 3, higher enrichment coverage, a Neo4j relationship graph, and the Python services behind them.',
    intro: 'MENT is a privacy-first network-intelligence platform. When a user adds or imports contacts, an enrichment pipeline searches several sources and builds a profile for each person. I worked on that pipeline, the relationship graph, and the backend services around both.',
    highlights: [
      'Cut a core AI pipeline from ==about 15 minutes to under 3== by splitting one large extraction prompt into parallel calls and merging the results in Python.',
      'Raised enrichment coverage by ==about 33%== and first-match accuracy by ==5%== over the previous version, measured offline on 250 hand-labeled contacts.',
      'Contributed MCP tools, RabbitMQ retries and Grafana tracing to the multi-agent enrichment workflows.',
      'Designed and built a Neo4j graph of people, employers and shared interests.',
    ],
    stack: ['Python', 'Azure OpenAI', 'Gemini 2.5 Pro', 'GPT-4.1', 'MCP', 'Neo4j', 'RabbitMQ', 'Celery', 'Django', 'Grafana'],
    sections: [
      {
        id: 'pipeline', title: 'From about 15 minutes to under 3', label: 'Pipeline runtime',
        paragraphs: [
          'A contact with many matching profiles and many sources could take up to 15 minutes. One large prompt was filling the entire contact schema, and more LLM calls merged what the different sources said.',
          'I split the schema into parts, such as professional, personal and address details, and gave each part its own small prompt. The calls run in parallel with backoff and retries. Merging moved out of the LLM and into Python, where each field has its own strategy: keep every value, trust the highest-priority source, or take the most frequent answer.',
          'The pipeline then finished in ==under 3 minutes==.',
        ],
        scope: 'The timing result belongs to parallel asynchronous extraction plus Python merging, mapping, and validation. It is separate from the Neo4j graph and the multi-agent workflows. Workload size, percentile latency, and the measurement protocol are not recorded.',
      },
      {
        id: 'coverage', title: 'More of the profile, for the right person', label: 'Enrichment quality',
        paragraphs: [
          'The first version left many fields empty, and it sometimes merged two people who shared a name and a company. The second version was an agentic workflow in four stages: plan which sources to search and in what order, collect, validate, then evaluate and rank.',
          'Names were compared across spellings and scripts, so Ahmad, Ahmed, Ahmet and أحمد could all be the same person. That comparison was weighed with job title, company, experience, country and other identifiers. When only the photo told two people apart, the team added profile image comparison.',
          'On 250 hand-labeled contacts, coverage rose by ==about 33%==, meaning more profile fields were collected, and first-match accuracy rose by ==5%== compared with the previous version.',
        ],
        scope: 'The 33% is data-enrichment coverage (more profile fields collected), and the 5% is first-match accuracy. Both were measured offline against the prior version on 250 manually labeled contacts. Whether they are relative improvements or percentage points is not specified, and the exact before and after values are not recorded. Neither number is attribution accuracy or a knowledge-graph benchmark. The image comparison was a team change; its method is not specified. Separately, Ahmad compared versions 1 and 2 in an offline A/B test on accuracy, completeness, groundedness, and latency; those results and statistical methods are not specified.',
      },
      {
        id: 'agents', title: 'Agents, tools and retries', label: 'Multi-agent contribution',
        paragraphs: [
          'Enrichment ran whenever a user added or imported contacts, and searched through tools including Proxycurl, Wikidata and SerpAPI. I contributed to the multi-agent workflows: integrating Model Context Protocol tools, connecting RabbitMQ with retries, and tracing in Grafana.',
          'Each model had a job. Gemini 2.5 Pro planned, GPT-4.1 executed, and Gemini 2.5 Flash took the steps where speed mattered most. In production, users could rate individual fields, and the team reviewed that feedback.',
        ],
        scope: 'This is a contribution to a team system. LangGraph and LangChain are not documented for MENT. The number of agents and workflows, their exact topology, contact volumes, and cost are not documented.',
      },
      {
        id: 'graph', title: 'A graph of who is connected to whom', label: 'Graph engineering',
        paragraphs: [
          'I designed and implemented a Neo4j graph of contact profiles and their relationships. It answers questions that are awkward in tables: who shares an interest or an employer, and who can introduce you through people you both know.',
        ],
        scope: 'This is graph data modeling and multi-hop relationship traversal. It does not establish a production GraphRAG deployment, and it is not linked to the coverage or accuracy measurements.',
      },
      {
        id: 'services', title: 'Workers and APIs behind it', label: 'Backend',
        paragraphs: [
          'I built and deployed Python microservices and Celery workers for data collection, enrichment and insight generation, and integrated Azure OpenAI into retrieval and conversational services.',
          'For a couple of months I also built Django APIs for generating insights and drafting emails and messages, plus the database work for importing and exporting contacts.',
        ],
        scope: 'Django REST Framework use and the Django deployment scope are not specified. Ahmad mostly used Cursor as his AI coding tool at MENT.',
      },
    ],
  },
  {
    slug: 'lableb', name: 'Lableb', period: 'Aug 2020 to Sep 2023',
    role: 'AI Engineer', location: 'Remote', headquarters: 'Dubai, UAE',
    category: 'Arabic search and NLP for businesses',
    title: 'Arabic search, spam filtering and the language services behind them',
    summary: 'A production spam classifier in Go, contributions to a SaaS Arabic search engine on Solr, and Arabic NLP models and microservices.',
    intro: 'Lableb provides Arabic search and language technology to other businesses. I joined as an AI engineering intern from April to July 2020 and continued as an AI engineer, moving between model research and the services that put it to use.',
    highlights: [
      'Built a production spam classifier in Go that handled ==up to 30,000 requests a day== and filtered ==about 90%== of spam queries.',
      'Contributed to a SaaS Arabic search engine on Apache Solr, with client collections of hundreds of thousands of documents.',
      'Compared n-gram and neural approaches to Arabic spelling correction and moved to KenLM for its better runtime.',
      'Trained and evaluated Arabic NER, part-of-speech and transliteration models, and built microservices in Python, Go and Java.',
    ],
    stack: ['Python', 'Go', 'Java', 'Apache Solr', 'TensorFlow', 'Hugging Face', 'KenLM', 'NLTK', 'Azure Machine Learning', 'DVC', 'Flask', 'Spring Boot'],
    sections: [
      {
        id: 'spam', title: 'A spam classifier in Go', label: 'Production service',
        paragraphs: [
          'Search boxes on public websites collect a lot of junk. I built a B2B service in Go that classifies incoming queries and filters the spam. It handled ==up to 30,000 requests a day== and caught ==about 90%== of spam queries, with care taken not to block real ones.',
        ],
        scope: 'The 90% describes the share of spam queries detected or filtered. It is not overall accuracy, precision, or F1. No false-positive rate, customer count, or service-level objective is recorded. The Go framework used for this service is not specified.',
      },
      {
        id: 'search', title: 'Search for Arabic websites', label: 'SaaS search contribution',
        paragraphs: [
          'I contributed to the SaaS search engine that Arabic websites use, built on Apache Solr and microservices. Client collections ranged from thousands to hundreds of thousands of documents.',
          'I ran offline A/B comparisons on query datasets to choose between variants of spelling correction, entity recognition, transliteration and retrieval. I also watched the live engine through a dashboard of total searches, click-through rate, searches with no results, and the most used filters.',
        ],
        scope: 'This was a contribution to a team product. Individual Solr configuration, indexing, or relevance tuning is not documented, nor are query volumes and latency. Collection sizes are per client and must not be summed. The A/B comparisons were offline on query datasets; no live randomized traffic, statistical significance, or business uplift is documented. Ahmad used the dashboard; who built it is not specified. This is website search, not e-commerce product search.',
      },
      {
        id: 'spelling', title: 'Correcting Arabic spelling', label: 'Research and engineering',
        paragraphs: [
          'I worked through several approaches to spelling correction, from NLTK n-gram models to neural noisy-channel models. KenLM gave comparable results with a better runtime, so that is where I moved. Datasets and model artifacts were versioned with DVC.',
        ],
        scope: 'No quantified quality improvement is published for this work because the metric and baseline are not established.',
      },
      {
        id: 'language-services', title: 'Models and language services', label: 'Arabic NLP',
        paragraphs: [
          'I researched, trained and evaluated Arabic models for named entity recognition, part-of-speech tagging and transliteration in Azure Machine Learning, tracking F1, precision, recall or accuracy depending on the task.',
          'On the service side I built microservices for synonym extraction, English-to-Arabic transliteration, turning free text into structured data, and Arabic word stemming, which I wrote in Go. Across the services I worked with Python and Flask, Go and Fiber, and Java with Spring Boot.',
        ],
        scope: 'These research models are distinct from the production spam service; which models were rolled out is not specified. The record does not assign every framework to a particular service or give throughput for each one.',
      },
    ],
  },
  {
    slug: 'second-memory', name: 'Second Memory', period: 'Personal project, 2026',
    role: 'Design and engineering', location: 'Self-hosted application', headquarters: '',
    category: 'Personal knowledge assistant',
    title: 'A searchable memory for things I find online',
    summary: 'A self-hosted assistant that saves links with editable summaries and finds them again with hybrid search and a tool-using assistant.',
    intro: 'I save a lot of articles, videos, posts and repositories, and then cannot find them. Second Memory stores each one with an editable summary and tags, and brings it back when I describe it in my own words. The backend is FastAPI and PostgreSQL; the client is a Flutter app for web and Android.',
    highlights: [
      'Hybrid retrieval: vector and full-text search, merged with Reciprocal Rank Fusion and scoped to the account inside the query.',
      'A LangGraph assistant that searches with tools, streams its answer, and can only link to items the server has verified.',
      'Falls back to keyword search when the embedding provider fails.',
      'Tests for ranking, filters, ownership, fallback and streaming, plus a Recall@k and MRR evaluation runner.',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'pgvector', 'LangGraph', 'LangChain', 'Gemini embeddings', 'Groq', 'Flutter', 'Docker Compose', 'GitHub Actions'],
    source: 'https://github.com/ahmadnouh97/my-second-memory',
    sections: [
      {
        id: 'saving', title: 'Saving more than a link', label: 'Product',
        paragraphs: [
          'Paste a URL and the app extracts the public metadata, then writes a title, a summary and tags. All of them can be edited, and existing tags are reused where they fit. On Android, items can come straight from the share menu.',
          'Everything can be filtered by tag and type, and exported or imported as JSON or CSV with duplicates skipped.',
        ],
        scope: 'Ingestion works with public metadata, descriptions, and summaries. It does not transcribe videos or index complete article bodies. The Android build is configured locally; the web client is the reproducible CI target.',
      },
      {
        id: 'retrieval', title: 'Two searches, one ranking', label: 'Hybrid retrieval',
        paragraphs: [
          'Vector search understands a paraphrase but can miss an exact name. Full-text search does the opposite. Second Memory runs both and merges the two ranked lists with Reciprocal Rank Fusion, using a constant of 60.',
          'Embeddings come from gemini-embedding-001 at 768 dimensions, with separate task types for documents and queries. Account ownership and filters are applied inside the database query, before the candidate limit, so a strict filter cannot empty the results by accident. If the embedding provider fails, search continues on keywords alone.',
        ],
        scope: 'Search covers saved titles, metadata, and summaries, not passage-level document question answering. The fallback handles specified embedding-provider failures; database errors still propagate. Whether the vector and full-text queries run concurrently is not documented.',
      },
      {
        id: 'assistant', title: 'An assistant that cannot invent a source', label: 'Tool-using assistant',
        paragraphs: [
          'The assistant is built with LangGraph and LangChain on hosted Groq inference. It calls search and listing tools, then streams its answer to the Flutter client.',
          'Under each answer it shows the saved items it used. The server builds those cards only from results the tools were authorized to return, so invented IDs and duplicates are dropped before anything reaches the screen.',
        ],
        scope: 'The documented default model is openai/gpt-oss-120b on Groq. Server validation constrains the item cards; it does not guarantee that the prose of an answer is free of hallucination, and cards are references to saved items, not passage-level citations.',
      },
      {
        id: 'delivery', title: 'Tests, deployment and a small evaluation', label: 'Delivery',
        paragraphs: [
          'The app and database run in Docker Compose on my own VPS, with Alembic migrations. GitHub Actions runs the backend and Flutter tests and builds the web release.',
          'I also wrote a runner that reports Recall@k, MRR and latency. The first run was a smoke test: eight labeled queries over eight synthetic notes, where the right note was always ranked first, with a median API latency of ==324.7 ms==. It shows the plumbing works. It is far too small to say how good retrieval is in general.',
        ],
        scope: 'The run was recorded on 11 September 2026: Recall@5 and MRR@5 were both 1.0, in one sequential pass with real Google embeddings after warmup. It is not a general accuracy, production-scale, or baseline-comparison result. Current uptime is not verified.',
      },
      {
        id: 'limits', title: 'What it does not do yet', label: 'Known limits',
        paragraphs: [
          'It searches titles, metadata and summaries, not the full text of an article or the transcript of a video. The app and database are self-hosted, but answers and embeddings still depend on Groq and Google. It is a personal deployment, not a public service.',
        ],
        scope: 'The Second Memory application depends on hosted Groq inference and Google embeddings. No user, adoption, or cost figures are documented.',
      },
    ],
  },
];

export interface SkillGroup { name: string; note: string; work: string[]; personal: string[]; also?: string[] }
export const skills: SkillGroup[] = [
  {
    name: 'LLM applications and agents', note: 'Tool calling, structured outputs, tracing, and people in the loop.',
    work: ['LangGraph', 'LangChain', 'MCP', 'Azure OpenAI', 'GPT-4.1', 'Gemini 2.5', 'Docling', 'Langfuse', 'Ollama'],
    personal: ['LangGraph', 'LangChain', 'Groq', 'Gemini embeddings', 'RAG'],
  },
  {
    name: 'Search, retrieval and recommendations', note: 'From Solr to vectors to graphs, and measuring which is better.',
    work: ['Apache Solr', 'pgvector', 'Content-based filtering', 'Embeddings', 'Neo4j', 'Offline A/B testing'],
    personal: ['Hybrid search', 'Reciprocal Rank Fusion', 'pgvector', 'ChromaDB', 'Sentence Transformers', 'Recall@k and MRR'],
    also: ['Milvus'],
  },
  {
    name: 'Arabic NLP and machine learning', note: 'Training, evaluating and choosing models.',
    work: ['Spelling correction', 'NER', 'POS tagging', 'Transliteration', 'Stemming', 'TensorFlow', 'Keras', 'Hugging Face', 'KenLM', 'NLTK', 'Azure Machine Learning', 'DVC', 'pandas'],
    personal: ['PyTorch', 'QLoRA', 'PEFT', 'TRL', 'scikit-learn', 'MLflow', 'Snorkel'],
  },
  {
    name: 'Backend engineering', note: 'Python first, with production work in Go and Java.',
    work: ['Python', 'FastAPI', 'Django', 'Flask', 'Go', 'Java', 'Spring Boot', 'Celery', 'RabbitMQ', 'Redis', 'PostgreSQL', 'Node.js'],
    personal: ['Python', 'FastAPI', 'SQLAlchemy', 'Pydantic', 'Alembic', 'SSE streaming'],
  },
  {
    name: 'Delivery and operations', note: 'Getting it out, then seeing what it does.',
    work: ['CI/CD', 'Automated tests', 'Docker', 'AWS EC2 G5', 'Grafana', 'Git', 'GitLab'],
    personal: ['Docker Compose', 'GitHub Actions', 'Cloudflare Pages', 'uv', 'Ruff'],
  },
  {
    name: 'Interfaces', note: 'Earlier professional work, and clients for my own projects.',
    work: ['Angular', 'Ionic', 'JavaScript', 'WebSockets'],
    personal: ['TypeScript', 'Flutter', 'Dart', 'Streamlit', 'Vite'],
  },
  {
    name: 'AI coding tools', note: 'Used daily for code, tests and documentation.',
    work: ['Claude Code', 'Cursor'],
    personal: ['Claude Code', 'Codex', 'Claude Code Skills'],
  },
];

export const timeline = [
  { period: 'Nov 2025 to Jul 2026', company: 'Blink', role: 'AI Engineer', place: 'Remote', href: '/work/blink/' },
  { period: 'Oct 2023 to Oct 2025', company: 'MENT', role: 'AI Engineer', place: 'Remote', href: '/work/ment/' },
  { period: 'Aug 2020 to Sep 2023', company: 'Lableb', role: 'AI Engineer', place: 'Remote', href: '/work/lableb/' },
  { period: 'Apr 2020 to Jul 2020', company: 'Lableb', role: 'AI Engineer Intern', place: '', href: '' },
  { period: 'Oct 2018 to Jan 2020', company: 'Code Experts', role: 'Web Developer', place: 'Damascus, on-site', href: '' },
];
export const codeExperts = {
  period: 'Oct 2018 to Jan 2020', role: 'Web Developer', location: 'Damascus, Syria, on-site',
  description: 'I built Angular interfaces and contributed Node.js backend work for Vooliom, a video-on-demand platform. For the taxi-booking service Alo Taxi I built the Ionic mobile app and the Angular 8 admin panel, and contributed to the WebSocket chat between drivers and riders.',
  stack: ['Angular', 'Ionic', 'Node.js', 'WebSockets'],
};
export const education = {
  degree: 'Bachelor’s degree in Information Technology Engineering, Artificial Intelligence specialization',
  school: 'Damascus University', period: '2015 to 2021',
};
export const languages = ['Arabic: Native or bilingual', 'English: Professional working proficiency', 'Turkish: Intermediate'];
export const certifications = [
  'TensorFlow Developer, DeepLearning.AI, July 2021',
  'Introduction to Machine Learning in Production, DeepLearning.AI',
  'Natural Language Processing in TensorFlow, DeepLearning.AI, June 2021',
  'Natural Language Processing with Probabilistic Models, DeepLearning.AI, March 2021',
  'Python for Data Science and AI, IBM, September 2020',
  'Certificate of Achievement, ICPC (programming contest), May 2018',
];

export interface Project { id: string; name: string; status: string; title: string; description: string; result: string; stack: string[]; url: string }
export const otherProjects: Project[] = [
  {
    id: 'sila-4b', name: 'SILA-4B', status: 'Fine-tuning experiment, 2026',
    title: 'A fine-tune that lost to its base model',
    description: 'Can Arabic-only fine-tuning make a small model better at calling tools? I trained a QLoRA adapter for Qwen3-4B on 6,600 synthetic Arabic examples, on an 8 GB laptop GPU, and fixed the pass criteria in advance.',
    result: 'It failed them. The adapter picked the right tool as often as the base model, but argument mistakes and clarifying questions it did not need cost it points in Arabic, and it slipped in English too. Both models ran with the same prompts, schemas and decoding, on test data checked for overlap with training. A second run on revised data is not finished.',
    stack: ['PyTorch', 'Transformers', 'QLoRA', 'PEFT', 'TRL', 'bitsandbytes', 'uv'], url: 'https://github.com/ahmadnouh97/sila-4b',
  },
  {
    id: 'topic-classification', name: 'Topic Classification', status: 'Machine learning pipeline, 2023',
    title: 'Tweet classification with the evaluation built in',
    description: 'An MLflow pipeline that trains, tunes and evaluates a classifier for six tweet topics, with a Streamlit interface for the data, the metrics and live predictions.',
    result: 'Snorkel slices report separately on tweets with emojis and on short tweets. The saved run scored a weighted F1 of 0.815 on 2,099 samples, from 0.47 on arts and culture to 0.91 on sports and gaming.',
    stack: ['Python', 'scikit-learn', 'MLflow', 'Snorkel', 'Streamlit'], url: 'https://github.com/ahmadnouh97/e2e-topic-classification',
  },
  {
    id: 'imdb-search', name: 'IMDb Semantic Search', status: 'Retrieval demo, 2024',
    title: 'Find a film by what happens in it',
    description: 'A Streamlit app that searches movies by meaning. Descriptions, titles, genres, dates and crew are embedded with all-MiniLM-L6-v2 and stored in ChromaDB.',
    result: 'It covers the whole path from cleaning a Kaggle dataset to indexing, querying and showing results.',
    stack: ['Python', 'ChromaDB', 'Sentence Transformers', 'Streamlit'], url: 'https://github.com/ahmadnouh97/imdb-semantic-search',
  },
  {
    id: 'onepass', name: 'OnePass Face Recognition', status: 'Computer vision app, 2025',
    title: 'Face recognition that stays on your machine',
    description: 'A webcam app that captures faces and recognizes the ones it has seen before. Frames, crops and embeddings are stored locally.',
    result: 'It uses MediaPipe and DeepFace when they are installed and falls back to plain OpenCV when they are not. The matching threshold is configurable.',
    stack: ['Python', 'OpenCV', 'MediaPipe', 'DeepFace', 'uv'], url: 'https://github.com/ahmadnouh97/onepass-face-recognition',
  },
  {
    id: 'this-site', name: 'This portfolio', status: 'Website and AI assistant, 2026',
    title: 'A site you can search and question',
    description: 'The search at the top of this site runs in your browser. The AI Twin runs on Cloudflare: it picks evidence from the same facts as these pages, drafts an answer, and has a second pass check the draft against that evidence.',
    result: 'A draft that fails the check is rewritten once, then withheld. Visitors only ever see an answer that passed.',
    stack: ['TypeScript', 'Vite', 'Cloudflare Pages', 'Groq', 'Turnstile', 'GitHub Actions'], url: 'https://github.com/ahmadnouh97/ahmad-nouh-portfolio',
  },
];
export const silaResults = [
  { name: 'Arabic tool calls', base: 58, tuned: 53, total: 70 },
  { name: 'Arabic, no tool needed', base: 17, tuned: 17, total: 30 },
  { name: 'English tool calls (BFCL)', base: 469, tuned: 457, total: 500 },
];

// Precise scope for the AI Twin. Not printed on pages.
export const knowledgeNotes = {
  blinkExtraction: 'The documented work covers extraction of structured flight and hotel data from PDFs and images using Docling and Gemini 2.5 Flash. It is document understanding, not a custom OCR engine. The specific OCR backend, processing order, endpoint, storage, message bus, extracted field names, JSON schema, tests, release status, and measured savings for this extraction workflow are not documented. The delivered recommendation services and the separate beta LangGraph agent do not establish those details.',
  independentProjectLimits: 'IMDb Semantic Search is a personal demo without recorded retrieval-quality, latency, production-scale, or usage measurements. OnePass is a local personal application without an established recognition-accuracy or false-match benchmark; results depend on framing and lighting. Its implementation does not establish employer use or biometric-security suitability.',
  topicClassification: 'The contribution is an end-to-end MLflow pipeline: CLI training, hyperparameter tuning, prediction, experiment artifacts, and class/slice evaluation, alongside Streamlit data, performance, and inference views. Training from the UI, a deployed prediction service, model registry use, exact classifier architecture, and a verified held-out split are not established. A saved historic evaluation records weighted F1 0.815438 on 2,099 evaluation samples; this is not the training-set size, overall accuracy, or a baseline improvement. The run has not been retrained for this portfolio.',
  experience: 'Approximately six years of professional AI engineering through July 2026. Professional LLM work at MENT/Blink from October 2023 through July 2026, approximately three years rounded; not six years of LLM work. Official historic title AI Engineer; no formal people-management or staff-level tenure established.',
  boundaries: 'Employment dates and work locations are as listed. Headquarters are not residence. Internship projects and arrangement are not separately established. No production GraphRAG, Kubernetes cluster ownership, live online A/B-testing result, or SAP experience established. A/B comparisons at Lableb and MENT were offline. Milvus experience is confirmed without a documented employer or scope. Do not infer expert mastery of all project dependencies, or invent client names, testimonials, publications, awards, or metrics.',
  language: 'Arabic: Native or bilingual. English: Professional working proficiency. Turkish: Intermediate.',
  secondMemoryLimits: 'The record does not establish whether vector and full-text queries run concurrently, how account identity is transported in a request, or the hardware used for the smoke run. Fallback handles specified embedding-provider failures, not a claim that all provider errors are handled. Server validation constrains saved-item cards; it does not guarantee that natural-language answers cannot hallucinate. The small smoke run measures retrieval and latency, not correctness of the whole application or a security guarantee.',
  sila: 'SILA-4B is an AI-assisted personal fine-tuning experiment with controlled base-versus-adapter evaluation. Arabic exact tool calls: base model 58/70, trained adapter 53/70. English BFCL AST: base model 469/500, trained adapter 457/500. Arabic no-call decisions were unchanged at 17/30. The original adapter regressed and failed acceptance; fine-tuning did not improve these recorded results. Training used 6,600 synthetic examples, split into 5,280 training and 1,320 validation rows, with QLoRA NF4, LoRA rank 16, and selected epoch-one checkpoint 330. The separate evaluation contained 100 Arabic cases (70 call and 30 no-call) and 500 English cases. The revised follow-up corpus has 9,060 training and 2,328 validation rows. It was stopped at checkpoint 110 without a final evaluation; an early-stopping criterion is not established. Reported scores depend on local artifacts absent from the public repository; no general claim about Arabic or QLoRA follows from one run.',
};
export const publicFacts = plain(JSON.stringify({ profile, cases, skills, timeline, education, languages, certifications, otherProjects, codeExperts, knowledgeNotes }));
