// server/chat/kb.js
// Everything that touches the knowledge base (public/kb.json):
//   1. fillTemplate  — swaps {email}, {availableFrom}, … for real values
//   2. kbAsContext   — the whole KB as one text block for the LLM prompt
//   3. kbReply       — the no-LLM fallback: keyword retrieval, no model needed
//
// Why does a fallback exist at all? The free OpenRouter tier allows ~50 requests
// a day for the whole account. When that runs out (or a free model is down),
// visitors still get a correct answer — just a less chatty one.

/** "mailto:a@b.com" → "a@b.com" (the mailto: prefix is for links, not for reading). */
const plainEmail = (email) => String(email || "").replace(/^mailto:/, "");

/** Values for every {placeholder} that can appear in kb.json chunk texts. */
export function templateVars(kb, availableFrom) {
  const c = kb?.meta?.contact || {};
  return {
    email: plainEmail(c.email),
    linkedin: c.linkedin || "",
    github: c.github || "",
    resumePdf: c.resumePdf ? `https://nidhijoshi.dev${c.resumePdf}` : "",
    availableFrom,
  };
}

export function fillTemplate(text, vars) {
  // /\{(\w+)\}/g finds every {word}; the callback looks the word up in `vars`.
  // Unknown placeholders are left as-is so a typo is visible instead of silently blank.
  return String(text || "").replace(/\{(\w+)\}/g, (match, key) => (key in vars ? vars[key] : match));
}

/**
 * The entire KB as plain text. Our KB is ~3k tokens, small enough to give the model
 * ALL of it on every request. That is simpler and more accurate than picking
 * "relevant" chunks first: retrieval can only miss, and with everything in the
 * prompt there is nothing to miss. (Retrieval earns its keep once a KB is too big to fit.)
 */
export function kbAsContext(kb, vars) {
  return (kb.chunks || [])
    .map((ch) => `## ${ch.title}\n${fillTemplate(ch.text, vars).trim()}`)
    .join("\n\n");
}

// ─── Keyword retrieval (fallback only) ─────────────────────────────────────────

const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "to", "of", "in", "on", "for", "with", "is", "are",
  "what", "does", "do", "did", "she", "her", "nidhi", "you", "your", "me", "about", "tell", "can", "i",
]);

export function normalize(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function tokenize(s) {
  return normalize(s).split(" ").filter((w) => w && !STOP_WORDS.has(w));
}

/**
 * Score = how strongly a chunk matches the question.
 * Multi-word keywords ("when can", "chrome extension") score as whole phrases —
 * that's what distinguishes "start date" from a question that merely contains "date".
 */
function scoreChunk(question, qTokens, chunk) {
  const qSet = new Set(qTokens);
  const q = ` ${normalize(question)} `; // padded so " jetson " never matches inside another word
  let score = 0;
  for (const kw of chunk.keywords || []) {
    const k = normalize(kw);
    if (k.includes(" ")) { if (q.includes(` ${k} `)) score += 6; }
    else if (qSet.has(k)) score += 4;
  }
  for (const t of (chunk.tags || []).flatMap(tokenize)) if (qSet.has(t)) score += 2;
  for (const t of tokenize(chunk.title)) if (qSet.has(t)) score += 1;
  return score;
}

export function retrieve(kb, question, k = 2) {
  const qTokens = tokenize(question);
  return (kb.chunks || [])
    .map((chunk) => ({ chunk, score: scoreChunk(question, qTokens, chunk) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

const GREETING = /^(hi|hey|hello|hola|yo|good (morning|afternoon|evening))\b/;

/** Deterministic reply: no model, same facts. */
export function kbReply(kb, question, vars) {
  const q = normalize(question);
  if (GREETING.test(q) && q.split(" ").length <= 3) {
    return "Hi! I'm Port Bot. Ask me about Nidhi's projects, experience, skills, or when she can start.";
  }
  const top = retrieve(kb, question);
  if (!top.length || top[0].score < 4) {
    return `I don't have that one in my notes. Nidhi can answer it directly at ${vars.email}, or on LinkedIn: ${vars.linkedin}`;
  }
  // Only include the runner-up if it's nearly as relevant — otherwise it's noise.
  const picked = top.filter((x, i) => i === 0 || x.score >= top[0].score * 0.75);
  return picked.map(({ chunk }) => fillTemplate(chunk.text, vars).trim()).join("\n\n");
}
