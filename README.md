# nidhijoshi.dev

Personal portfolio of Nidhi Joshi, AI/ML Engineer. It's a scroll-driven, chapter-based site with a built-in chat assistant that answers questions about my work.

**Live:** [nidhijoshi.dev](https://nidhijoshi.dev)

## What it does

- **Chapter-based storytelling**: each project (Lumen, AutoDoc, Projection Mapper, Weed Detection) is one full-screen "chapter" with its own layout. GSAP and Lenis drive the animation and smooth scrolling.
- **Data-driven content**: chapters are plain TypeScript objects in `src/data/chapters/`. To reorder or add a chapter, edit the array in `src/data/chapters.ts`; no layout code needs to change.
- **Markdown blog**: posts in `content/posts/*.md` (front matter parsed with `gray-matter`, rendered with `marked`) are pre-rendered to `/blog/<slug>`.
- **Portfolio chat assistant**: a streaming chat widget backed by a Cloudflare Pages Function:
  - It answers with a free OpenRouter model, grounded in a curated knowledge base (`public/kb.json`).
  - If the model's quota runs out or the model is down, it falls back to keyword retrieval over the same knowledge base, so visitors still get a correct answer.
  - Per-IP rate limits and input-length caps protect the free quota.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | Next.js 15 (static export), React 19, TypeScript, Tailwind CSS 4 |
| Motion | GSAP, Lenis |
| Content | Markdown + gray-matter + marked |
| Chat backend | Cloudflare Pages Functions, OpenRouter API, JSON knowledge base |
| Hosting | Cloudflare Pages |

## How it works

```mermaid
flowchart LR
    V[Visitor] -->|static pages| CF[Cloudflare Pages<br/>Next.js static export]
    V -->|POST /api/chat| FN[Pages Function<br/>functions/api/chat.js]
    FN -->|rate limit + prompt| OR[OpenRouter<br/>free LLM]
    FN -->|fallback| KB[(public/kb.json<br/>keyword retrieval)]
    OR -->|streamed text| V
    KB -->|answer| V
```

`public/_routes.json` sends only `/api/*` to the function; everything else is served as free static files. The response header `X-Chat-Source` tells you who answered (`llm` or `kb`).

## Getting started

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # static export to out/
node --test "server/**/*.test.js"   # chat backend unit tests
```

The chat function needs `OPENROUTER_API_KEY`:
- **Production**: set it in the Cloudflare Pages project's settings.
- **Local development**: set it in `.dev.vars` (gitignored).
- **Without it**: the assistant uses the knowledge-base fallback.

## Project structure

```
src/
  app/                 Next.js routes (home page, /blog/[slug])
  components/          Panels, chat widget, animated text
    compositions/      One layout per chapter type (hero, bilateral, blog, ...)
  data/chapters/       Content for each chapter
  hooks/, lib/         Animation and theme helpers
content/posts/         Blog posts (Markdown)
functions/api/chat.js  Cloudflare Pages Function for the chat assistant
server/chat/           Prompt building, OpenRouter streaming, KB retrieval (+ tests)
public/kb.json         Knowledge base the assistant answers from
tutorials/             Step-by-step walkthrough of how this codebase is built
```
