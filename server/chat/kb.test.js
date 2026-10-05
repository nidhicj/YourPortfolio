// Run with: node --test "server/**/*.test.js"
// These check the no-LLM fallback against the real public/kb.json.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { templateVars, kbReply, retrieve, fillTemplate, kbAsContext } from "./kb.js";

const kb = JSON.parse(readFileSync(new URL("../../public/kb.json", import.meta.url), "utf8"));
const vars = templateVars(kb, "December 1, 2026");

const topId = (q) => retrieve(kb, q)[0]?.chunk.id;

test("questions route to the right chunk", () => {
  assert.equal(topId("When can she start?"), "availability");
  assert.equal(topId("Tell me about Lumen"), "project-lumen");
  assert.equal(topId("what was the chrome extension project"), "project-autodoc");
  assert.equal(topId("Has she worked with LangGraph agents?"), "work-independent");
  assert.equal(topId("where did she study"), "education");
  assert.equal(topId("how do I contact her"), "contact");
  assert.equal(topId("weed detection accuracy"), "project-weed-detection");
});

test("availability reply contains the computed date and a plain email", () => {
  const reply = kbReply(kb, "is she available to start in January?", vars);
  assert.match(reply, /December 1, 2026/);
  assert.match(reply, /joshichi\.nidhi@gmail\.com/);
  assert.doesNotMatch(reply, /mailto:/);
});

test("unknown questions get the contact fallback, not a random chunk", () => {
  assert.match(kbReply(kb, "what is the capital of Peru?", vars), /don't have that one/);
});

test("greeting gets a greeting", () => {
  assert.match(kbReply(kb, "hey", vars), /Port Bot/);
});

test("no unfilled {placeholders} survive into the LLM context", () => {
  assert.doesNotMatch(kbAsContext(kb, vars), /\{\w+\}/);
  assert.equal(fillTemplate("{nope}", vars), "{nope}"); // unknown keys stay visible
});
