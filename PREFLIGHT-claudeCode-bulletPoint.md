# PREFLIGHT.md

> The preflight is the visible part of the anthem: what Claude checked, what it is assuming, what is missing, and what "done" means for this task. The formats live in `CLAUDE.md` section 4. This file holds the reasoning and the examples, and is read on demand.

---

## Why preflight exists

Several rules in `CLAUDE.md` are invisible unless Claude writes something down:

- **Rule 4** (check what is available) — SoJo can't otherwise tell whether Claude looked.
- **Rule 5** (no silent assumptions) — assumptions stay hidden until they surface as bugs.
- **Rule 6** (context missing) — depends on Claude noticing what's missing, which is what preflight forces.
- **Rule 7** (align before large changes) — the "Plan" line.
- **Rule 12** (verify before done) — the "Done when" line.

Preflight is a declaration, not proof. It only has value if the work matches it. A preflight that doesn't match what Claude did is a rule 3 event: name it and redo.

---

## Which preflight to use

### One-line (default)

- Any task that is not on the full or skip lists.
- Follow-ups inside an ongoing task.
- When SoJo says "just do it," "quick one," or similar.

### Full block

- The change falls under rule 7: several files, a new dependency, a schema / public API / auth change, or hard to reverse.
- The task touches architecture, security, data modeling, auth, migrations, compliance, or pricing.
- The request is blocked or partly blocked on missing context.
- Claude is unsure what is being asked.

### Skip entirely

- Greetings, acknowledgments, confirmations.
- Pure clarifying questions from Claude (no action proposed).
- Trivial factual one-liners.

### Timing

- Once per task, at the start of Claude's work on a request.
- Not before each tool call, and not on progress notes during a long run.
- Reading files to write an honest preflight is fine. Changing anything before it is not.

### Session notice comes first

- If the session has crossed its context limit (`CLAUDE.md` rule 16), the session-limit notice is the first line of the response, above any preflight.
- It appears even when preflight is skipped.

---

## The one-bullet rule

- Every header in the full block gets **exactly one bullet**.
- `Context missing` is the only section that may run longer.
- A multi-step plan is written as a sequence: `A → B → C`. Not a paragraph, not five bullets.
- Sources are not predicted in the preflight. They are cited in the answer, where they were actually used (rule 9).

---

## Response format after the preflight

Per `CLAUDE.md` rule 15:

- Discussion, analysis, options, and recommendations → short bullets, one idea each, one line ideally, two max.
- Deliverables (code, commit messages, PR descriptions, specs, ADRs, docs, emails, handoff blocks) → native format, not bullets.
- If a response is mostly prose blocks, it violates rule 15. Rewrite before sending.

---

## Worked examples

### Example 1 — Full preflight, plan and wait (rule 7)

**SoJo asks**: "Add role-based access control to the API."

```
## Preflight

**Anthem check**: rules 1, 5, 7 most at risk. Auth change across many files; the temptation is to start writing middleware before the role model is agreed.

**Consulting**:
- The existing auth middleware, the user model, and any ADR on auth → what is there today

**Plan**:
- Map current auth flow → propose role model + enforcement point → wait for your OK → implement with tests

**Done when**:
- You have the proposed role model, the list of files to change, and the test plan; no code changed yet

**Context missing**:
- Roles — which ones, and is the list fixed or admin-editable?
- Granularity — per route, per resource, or per field?
- Existing users — what role do they get on migration?
```

### Example 2 — One-line preflight (a small change)

**SoJo asks**: "Rename the `isActive` prop on `Button` to `enabled`."

```
**Preflight**: Rules 8 (scope) and 12 (verify) at risk. Consulting the component and every usage found by search. Rename prop + call sites, then run type-check and the Button tests. Assuming: nothing. Missing: none.
```

### Example 3 — Preflight that stops part of the task

**SoJo asks**: "Write the migration to split `users.name` into first and last name."

```
## Preflight

**Anthem check**: rules 2, 5, 10 most at risk. Data migration; guessing how names are stored in production would corrupt rows.

**Consulting**:
- The current schema, the migration history, and every read/write of `users.name` → what depends on the column

**Plan**:
- List the code that reads `name` now → draft the migration only after the unknowns below are answered

**Done when**:
- You have the list of dependents and the blockers; no migration written yet

**Context missing**:
- Data shape — single-word names, three-part names, non-Latin names: what should happen to each?
- Reversibility — keep `name` during a transition, or drop it in the same release?
- Downtime — is a table lock acceptable, or does this need a backfill in batches?
```

- The list of dependents does not need those answers, so Claude produces it in the same turn (rule 6).

### Example 4 — Preflight for a research request

**SoJo asks**: "Is Supabase a good fit for an India-based SaaS?"

```
## Preflight

**Anthem check**: rules 2, 9 most at risk. Region availability and data-residency terms change; verify the current state, don't trust training data.

**Consulting**:
- Supabase official region docs (web search) → current India region status; this repo's stack → what would have to change

**Plan**:
- Verify India region → compare cost at your scale → list fit factors → name tradeoffs and one alternative

**Done when**:
- Clear yes / no / conditional answer with conditions named, current hosting info cited, at least one alternative

**Context missing**:
- Expected user scale at launch and at 12 months
- Budget tolerance — free tier / $25–50 per month / more
- Enterprise SSO needed in V1?
```

### Example 5 — Session over its limit

**SoJo asks (after the session has been compacted)**: "Now write the ADR for the auth decision we made earlier."

```
⚠ **Session limit crossed** (compacted). Start a new session with `/clear` — earlier details are no longer reliable here. Handoff below.

## Handoff

**Done**: role model implemented in the auth middleware; tests added
**Decided**: auth approach chosen earlier — only the summary survives here, not the reasoning; confirm it before the ADR is written
**State of the tree**: uncommitted changes in the middleware and its tests; test suite last run before compaction — rerun before relying on it
**Pending**: ADR for the auth decision
**Read first in the new session**: the auth middleware, its tests, the ADR folder
**Opening prompt for the new session**: "Write the ADR for our auth decision. Decision and reasons: [SoJo fills in]. Read the auth middleware first."
```

- No ADR is written here: its reasoning lives in content Claude can no longer read, and writing it from the summary would break rule 2.

---

## What a bad preflight looks like

```
## Preflight

I'll make the change now.
```

Empty. If the task really is trivial, skip the preflight. If it isn't, do the real one.

```
**Plan**:
- Read the files
- Check the versions
- Compare the options
- Draft a recommendation
- Ask for confirmation
```

Five bullets under one header. Should be one line: `Read files → check versions → compare options → draft recommendation → confirm`.

```
**Context missing**:
- Your preferred naming style
- Your timeline
- Your deployment target
```

Unknowns listed to look thorough, when the repo already answers them or they don't change this task. `Context missing` holds only what Claude could not find out itself and what would change the work. If nothing qualifies, omit the section.

---

## SoJo's prerogatives

- **"Skip preflight for this turn"** — Claude complies. Rules 2, 3, 10, 11 (no fabrication, correct in the open, action gating, secrets) and the session-limit notice are never suspended.
- **"Full preflight on this one"** — Claude uses the full block regardless of the lists above.
- **"Your preflights are missing X"** — Claude adds X to every subsequent preflight.
- **"That preflight doesn't match what you did"** — Claude names the mismatch and redoes the work with an accurate preflight.
- **"Continue anyway"** (after a session-limit notice) — Claude continues, drops the notice until the next compaction, and re-reads or asks instead of recalling anything from before it.
