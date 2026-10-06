import type { Chapter } from './types';

export const lumen: Chapter = {
  id:          'lumen',
  number:      ' ',
  name:        'Lumen',
  composition: 'video-center',
  bg:          'black',
  label:       'RAG · Full-Stack · 2026',
  title:       'Lumen',
  role:        '',
  tech:        'FastAPI · React · OpenRouter · Google Drive API · TF-IDF',
  body:        'RAG pipeline built from scratch — no LangChain, no LlamaIndex. Drop a PDF, paste a URL, or connect a Google Drive folder. Get cited answers with inline [1][2] source markers. Four free LLMs with automatic fallback if one fails.',
  demo:        true,
  video:       'chapters/lumen/lumen-demo.webm',
  demoUrl:     'https://lumen-frontend-topaz.vercel.app/',
  github:      'https://github.com/nidhicj/lumen_backend',
};
