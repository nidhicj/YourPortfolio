// server/chat/openrouter.js
// Calls OpenRouter with streaming on, and turns its Server-Sent Events (SSE)
// into a plain stream of text that the browser can append as it arrives.
//
// What SSE looks like on the wire (one event per "data:" line):
//   : OPENROUTER PROCESSING                       ← comment/keep-alive, ignore
//   data: {"choices":[{"delta":{"content":"Hi"}}]}
//   data: {"choices":[{"delta":{"content":" there"}}]}
//   data: [DONE]

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

// "openrouter/free" is a router, not a model: OpenRouter picks an available free
// model per request. Pro: no model slug that goes stale. Con: style varies a bit.
export const MODEL = "openrouter/free";

const CONNECT_TIMEOUT_MS = 15_000; // max wait for OpenRouter to START answering
const TOTAL_TIMEOUT_MS = 45_000;   // hard cap on a whole answer

/**
 * Starts the request. Resolves once OpenRouter has accepted it (HTTP 200),
 * rejects on any error/timeout BEFORE the first byte — which is exactly the
 * window where we can still switch to the knowledge-base fallback cleanly.
 */
export async function openStream({ apiKey, messages, referer }) {
  // AbortController = the standard "cancel this fetch" switch.
  const controller = new AbortController();
  const connectTimer = setTimeout(() => controller.abort("connect timeout"), CONNECT_TIMEOUT_MS);
  const totalTimer = setTimeout(() => controller.abort("total timeout"), TOTAL_TIMEOUT_MS);

  try {
    const res = await fetch(OPENROUTER_URL, {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        // These two identify the app on OpenRouter's dashboard (optional, but polite).
        "HTTP-Referer": referer,
        "X-Title": "Nidhi Joshi Portfolio",
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        stream: true,
        // Why so high when answers are 2-4 sentences? Some free models "think" before answering,
        // and that hidden thinking COUNTS against max_tokens. At 400 we saw replies cut off after
        // one line (finish_reason: "length"). Free models cost nothing per token, so give headroom.
        max_tokens: 1500,
        temperature: 0.4, // low-ish: we want faithful answers, not creative ones
        // effort "low" = think briefly (faster first word); exclude = don't stream the thinking to us.
        reasoning: { effort: "low", exclude: true },
      }),
    });
    clearTimeout(connectTimer);

    if (!res.ok || !res.body) {
      clearTimeout(totalTimer);
      const detail = (await res.text().catch(() => "")).slice(0, 160);
      throw new Error(`OpenRouter ${res.status}: ${detail}`);
    }
    return { body: res.body, done: () => clearTimeout(totalTimer) };
  } catch (err) {
    clearTimeout(connectTimer);
    clearTimeout(totalTimer);
    throw err;
  }
}

/**
 * SSE bytes in → plain UTF-8 text out.
 * `onEmpty` supplies replacement text if the model finished without saying anything
 * (it happens with free models) — so the visitor never sees a blank bubble.
 */
export function sseToText(sseBody, { onEmpty, onFinish }) {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  let emitted = 0;
  let finishReason = null;

  function handleLine(line, controller) {
    if (!line.startsWith("data:")) return; // skips ": comments" and blank lines
    const data = line.slice(5).trim();
    if (data === "[DONE]") return;
    try {
      const json = JSON.parse(data);
      if (json.error) throw new Error(json.error.message || "stream error");
      const choice = json.choices?.[0];
      if (choice?.finish_reason) finishReason = choice.finish_reason;
      const text = choice?.delta?.content;
      if (text) {
        emitted += text.length;
        controller.enqueue(encoder.encode(text));
      }
    } catch (err) {
      console.error("[chat] bad SSE line:", err.message);
    }
  }

  // A TransformStream is a pipe with a function in the middle: bytes go in one side,
  // whatever we enqueue() comes out the other. Cloudflare streams it to the browser as we go.
  return sseBody.pipeThrough(
    new TransformStream({
      transform(chunk, controller) {
        // Network chunks don't respect line boundaries: one chunk may end mid-line.
        // So we buffer, split on newlines, and keep the last (possibly partial) line for next time.
        buffer += decoder.decode(chunk, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop();
        for (const line of lines) handleLine(line, controller);
      },
      flush(controller) {
        // Called once when the upstream ends. First: a final line with no trailing "\n".
        if (buffer) handleLine(buffer, controller);

        if (emitted === 0) {
          // Model said nothing visible (e.g. spent its whole budget thinking) → KB answer instead.
          controller.enqueue(encoder.encode(onEmpty()));
        } else if (finishReason === "length") {
          // Cut off mid-thought: say so rather than ending on half a sentence.
          controller.enqueue(encoder.encode(" …\n\n(That ran long — ask me to continue, or narrow the question.)"));
        }
        onFinish?.(emitted, finishReason);
      },
    })
  );
}
