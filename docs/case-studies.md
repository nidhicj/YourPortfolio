# Case studies (draft 1, 2026-12-16)

Status: draft, awaiting approval. Every number comes from the project's code, a test run or a recorded log. No client results are claimed, because none have been measured.

**Positioning line:** I build AI agents and automations that check their own work, recover when something fails, and keep a person in charge of what matters.

---

## 1. A research agent that checks its claims against the source

**Client problem.** Teams want AI to do their reading, but a confident summary with an invented fact costs more time than it saves.

**What I built.** Give it a topic. It splits the topic into angles, searches the web, arXiv, Hugging Face and GitHub, discards weak sources, summarises the rest and writes a digest.

**How it works**
- A supervisor runs one worker per angle in parallel. An angle with too few usable sources gets one retry, and one failed worker can't stop the others.
- A second AI model, never the one that wrote the summary, reviews each claim against the source text.
- Code has the final say: a claim only counts as "grounded" if the supporting quote really appears in the source. Unsupported claims are left out of the digest.
- Duplicate articles are caught by URL, by title and by meaning, before any AI budget is spent scoring them.

**Proof**
- 123 automated tests pass.
- Recorded live run: 13 sources found, 5 kept, 11 claims checked. 7 were backed by a verified quote, 4 were marked partial.
- That run took 22 AI requests and under 8 minutes, on free models.

**Stack:** Python, LangGraph, FastAPI, PostgreSQL with pgvector, Docker, OpenRouter

---

## 2. Email outreach that tracks itself, in n8n

**Client problem.** Outreach run from a spreadsheet gives no view of who opened, who clicked or which addresses bounced.

**What I built.** Two scheduled n8n workflows. One sends personalised emails to new leads in Google Sheets. The other finds bounces and updates the sheet. A private dashboard shows the results.

**How it works**
- Leads already contacted are skipped, and the database allows each address only once per campaign.
- Opens likely caused by Apple Mail's privacy feature are flagged, so the dashboard can exclude them from the open rate.
- Tracked links only redirect to approved domains, so they can't be abused to send people to malicious sites.
- Opens and clicks are counted inside the database, so simultaneous events aren't lost.

**Proof**
- 21-node workflow covering sending, tracking and bounce handling.
- Dashboard with campaign, date and domain filters, plus CSV export.

**Stack:** n8n, Supabase (PostgreSQL, Edge Functions), Google Sheets, Gmail, Next.js, TypeScript

---

## 3. Timesheet checks and reminders across three systems, in n8n

**Client problem.** Someone has to chase incomplete timesheets every week, comparing logged hours, leave and project codes by hand.

**What I built.** A scheduled n8n workflow that compares logged hours with expected hours, checks entries against business rules and emails the people who need to fix something.

**How it works**
- Combines work logs, Jira issues and team membership, and leave records.
- Subtracts holidays and leave before deciding that someone is short on hours.
- When an entry lacks a contract number or client, it emails an administrator and waits for a response before continuing.
- Groups each person's problems into one email instead of sending one per error.

**Proof**
- 48-node workflow, scheduled Tuesday to Friday.
- Requests to Jira are batched and paced, and entries already stored aren't duplicated.

**Stack:** n8n, Jira API, ActivityTimeline API, PostgreSQL, Gmail, JavaScript

---

## 4. An email agent that runs on a schedule without a server

**Client problem.** Many AI automations work in a demo, then fail quietly when a model is retired, a job runs late or a reply arrives out of order.

**What I built.** An agent that sends scheduled check-in emails, reads the replies, records the answers and adjusts its next message.

**How it works**
- Runs every 15 minutes on GitHub Actions, with no server to maintain. A late run can't send the same check-in twice.
- Checks daily that its AI model is still available. If not, it switches to a backup and sends a notification.
- Structured replies are read by plain code. AI is used only for free-form text.
- Late replies are filed under the day they were sent, a fix made after a real reply arrived three days late.
- If the AI is down, the person still gets a confirmation.

**Proof**
- 46 automated tests pass, and they run before every scheduled run.
- Ran on its schedule for five days, August 10 to 14, 2026, with one user: me.

**Stack:** Python, Gmail API, GitHub Actions, SQLite, OpenRouter

---

## 5. CV tailoring with guardrails against made-up experience

**Client problem.** AI is good at rewriting documents and just as good at adding things that aren't true.

**What I built.** A tool that adapts a CV to a job description and produces a print-ready PDF in the original layout.

**How it works**
- The AI never rewrites the document. It returns a short, structured list of edits, and code applies them.
- Code flags any rewritten line containing a number that wasn't in the original.
- Missing skills are reported as gaps, not added to the CV.
- A person reviews every change before the PDF is created.

**Proof**
- 57 logged runs for 52 companies.
- One AI call per job, with a median of about 10,000 tokens.

**Stack:** Python, Claude, JSON Schema, BeautifulSoup, WeasyPrint
