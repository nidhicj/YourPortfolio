// functions/api/chat.js
// Cloudflare Pages Function → handles POST https://nidhijoshi.dev/api/chat
//
// How Pages finds this: any file under /functions becomes a route matching its path,
// and the exported onRequestPost / onRequestGet handle those HTTP methods.
// public/_routes.json sends only /api/* here; everything else stays a free static file.
//
// Request:  { messages: [{ role: "user" | "assistant", content: string }, ...] }
//           (legacy { message: string } still accepted)
// Response: text/plain, streamed. Header X-Chat-Source says who answered: "llm" or "kb".
//
// Secret: OPENROUTER_API_KEY — set in Cloudflare dashboard → Pages project → Settings →
// Variables and Secrets; locally in .dev.vars (gitignored). Without it, KB fallback only.

import { availabilityDate } from "../../server/chat/availability.js";
import { templateVars, kbAsContext, kbReply } from "../../server/chat/kb.js";
import { buildSystemPrompt } from "../../server/chat/prompt.js";
import { openStream, sseToText } from "../../server/chat/openrouter.js";

const MAX_USER_CHARS = 1000;
const MAX_ASSISTANT_CHARS = 2000;
const HISTORY_TURNS = 8;           // how many recent messages the model sees
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 20;               // requests per IP per minute
const LLM_WINDOW_MS = 60 * 60_000;
const LLM_MAX = 15;                // LLM answers per IP per hour; after that, KB answers

// ─── Rate limiting ──────────────────────────────────────────────────────────────
// Honest caveat: these Maps live in ONE Cloudflare isolate's memory. Cloudflare runs
// many isolates and recycles them, so this is a speed bump, not a wall. It's enough to
// stop one tab from burning the 50/day free quota; for a real wall, add a Cloudflare
// WAF rate-limiting rule on /api/chat (dashboard → Security → WAF).
const buckets = { req: new Map(), llm: new Map() };

function hit(map, key, windowMs, max, now) {
  const b = map.get(key);
  if (!b || now > b.resetAt) {
    map.set(key, { count: 1, resetAt: now + windowMs });
    if (map.size > 5000) map.clear(); // crude memory cap; fine for a portfolio
    return { ok: true };
  }
  if (b.count >= max) return { ok: false, retryAfterS: Math.ceil((b.resetAt - now) / 1000) };
  b.count++;
  return { ok: true };
}

// ─── Helpers ────────────────────────────────────────────────────────────────────

const textResponse = (status, body, extra = {}) =>
  new Response(body, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", ...extra },
  });

/**
 * Never trust the client's history: the browser could send anything, including a fake
 * "system" message. We keep only user/assistant roles, cap lengths, and require the
 * conversation to end with the visitor's question.
 */
function sanitizeMessages(body) {
  const raw = Array.isArray(body?.messages)
    ? body.messages
    : typeof body?.message === "string" ? [{ role: "user", content: body.message }] : null;
  if (!raw || raw.length === 0 || raw.length > 40) return { error: "Send at least one message." };

  const msgs = raw
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.trim() }))
    .filter((m) => m.content)
    .slice(-HISTORY_TURNS);

  const last = msgs[msgs.length - 1];
  if (!last || last.role !== "user") return { error: "The last message must be your question." };
  if (last.content.length > MAX_USER_CHARS) return { error: `Keep messages under ${MAX_USER_CHARS} characters.`, status: 413 };

  for (const m of msgs) {
    const cap = m.role === "user" ? MAX_USER_CHARS : MAX_ASSISTANT_CHARS;
    if (m.content.length > cap) m.content = m.content.slice(0, cap);
  }
  return { msgs, question: last.content };
}

async function loadKB({ request, env }) {
  // env.ASSETS is the Pages binding for this site's own static files, so the KB has a
  // single source of truth: public/kb.json. Fetched per request — it's a local asset read,
  // and it means a KB edit goes live with the next deploy without touching this code.
  const url = new URL("/kb.json", request.url);
  const res = await env.ASSETS.fetch(new Request(url));
  if (!res.ok) throw new Error(`kb.json ${res.status}`);
  const kb = await res.json();
  if (!Array.isArray(kb?.chunks)) throw new Error("kb.json has no chunks[]");
  return kb;
}

// ─── Handlers ───────────────────────────────────────────────────────────────────

export async function onRequestPost(context) {
  const { request, env } = context;
  const now = Date.now();
  const ip = request.headers.get("CF-Connecting-IP") || "local";

  const rl = hit(buckets.req, ip, RATE_WINDOW_MS, RATE_MAX, now);
  if (!rl.ok) {
    return textResponse(429, "You're sending messages quickly — give it a minute and try again.", {
      "Retry-After": String(rl.retryAfterS),
    });
  }

  let body;
  try { body = await request.json(); }
  catch { return textResponse(400, "Request body must be JSON."); }

  const parsed = sanitizeMessages(body);
  if (parsed.error) return textResponse(parsed.status || 400, parsed.error);

  try {
    const kb = await loadKB(context);
    const { label: availableFrom } = availabilityDate(new Date(now));
    const vars = templateVars(kb, availableFrom);
    const fallback = () => kbReply(kb, parsed.question, vars);

    const apiKey = env.OPENROUTER_API_KEY;
    const llmAllowed = apiKey && hit(buckets.llm, ip, LLM_WINDOW_MS, LLM_MAX, now).ok;
    if (!llmAllowed) {
      if (!apiKey) console.warn("[chat] OPENROUTER_API_KEY not set — KB fallback only");
      return textResponse(200, fallback(), { "X-Chat-Source": "kb" });
    }

    const today = new Date(now).toLocaleDateString("en-US", {
      timeZone: "America/New_York", month: "long", day: "numeric", year: "numeric",
    });
    const system = buildSystemPrompt({ context: kbAsContext(kb, vars), availableFrom, today, vars });

    try {
      const upstream = await openStream({
        apiKey,
        referer: new URL(request.url).origin,
        messages: [{ role: "system", content: system }, ...parsed.msgs],
      });
      const stream = sseToText(upstream.body, {
        onEmpty: fallback,
        onFinish: (chars, finish) => { upstream.done(); console.log(`[chat] llm done: ${chars} chars, finish=${finish}`); },
      });
      return new Response(stream, {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Chat-Source": "llm",
          // Tells proxies not to buffer the stream, so words arrive as they're generated.
          "X-Accel-Buffering": "no",
        },
      });
    } catch (err) {
      // Typical: 429 when the daily free quota is used up, 5xx/timeout when a free model is down.
      console.error("[chat] LLM unavailable, KB fallback:", err.message || err);
      return textResponse(200, fallback(), { "X-Chat-Source": "kb" });
    }
  } catch (err) {
    console.error("[chat] failed:", err);
    return textResponse(500, "Something broke on my side. You can reach Nidhi at joshichi.nidhi@gmail.com.");
  }
}

export async function onRequestGet() {
  return textResponse(405, 'POST { "messages": [{ "role": "user", "content": "..." }] } to chat.', { Allow: "POST" });
}
