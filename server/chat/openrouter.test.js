// Run with: node --test "server/**/*.test.js"
// Feeds hand-written SSE into sseToText — no network, no quota used.
import { test } from "node:test";
import assert from "node:assert/strict";
import { sseToText } from "./openrouter.js";

const delta = (content, finish = null) =>
  `data: ${JSON.stringify({ choices: [{ delta: { content }, finish_reason: finish }] })}\n`;

/** Builds a byte stream from string pieces (each piece = one network chunk). */
function streamOf(...pieces) {
  const enc = new TextEncoder();
  return new ReadableStream({
    start(c) { for (const p of pieces) c.enqueue(enc.encode(p)); c.close(); },
  });
}

async function run(sse, onEmpty = () => "FALLBACK") {
  let finish;
  const out = sseToText(sse, { onEmpty, onFinish: (_, f) => { finish = f; } });
  return { text: await new Response(out).text(), finish };
}

test("joins deltas, ignores comments and [DONE]", async () => {
  const { text, finish } = await run(streamOf(": OPENROUTER PROCESSING\n\n", delta("Hello"), delta(" world", "stop"), "data: [DONE]\n"));
  assert.equal(text, "Hello world");
  assert.equal(finish, "stop");
});

test("handles a line split across two network chunks", async () => {
  const line = delta("split");
  const { text } = await run(streamOf(line.slice(0, 20), line.slice(20)));
  assert.equal(text, "split");
});

test("processes a final line that has no trailing newline", async () => {
  const { text } = await run(streamOf(delta("a"), delta("b").trimEnd()));
  assert.equal(text, "ab");
});

test("empty model output → fallback text", async () => {
  const { text } = await run(streamOf(delta("", "length")));
  assert.equal(text, "FALLBACK");
});

test("truncated output gets an honest 'ran long' note", async () => {
  const { text } = await run(streamOf(delta("Half a sent", "length")));
  assert.match(text, /^Half a sent …/);
  assert.match(text, /ran long/);
});
