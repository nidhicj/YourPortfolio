---
name: Timesheet Checks
does: Checks everyone's timesheet and reminds only the people who need it
stack: n8n, Jira API, ActivityTimeline API, PostgreSQL, Gmail, JavaScript
role: Design and build, for a client
group: automations
year: 2025–2026
order: 7
ground: mat4
says: Hours counted, leave taken off, one note each. Nobody is chased for a day they were away.
---

# Overview

<!-- Short and Full. Two or three sentences.
     What is it, in one breath? -->

Each person on a team gets one email saying exactly what to fix in their timesheet, and the people who are up to date hear nothing. A scheduled workflow does the check four mornings a week: who has logged too few hours, who was on leave, which entries are missing a contract number. It replaced an administrator going through every timesheet by hand each week. The client still uses it today.

# The problem

<!-- Short and Full. One paragraph.
     Why did this need to exist? What was the objective, and what was wrong
     or missing before it? -->

Timesheets decide what a consulting team can bill, so they have to be complete and they have to be right. Checking them meant holding three things side by side: the hours each person logged, the days they were off, and the details of the job each entry was booked to. Then came the chasing, one message at a time. It was slow work, and it came round again every week.
point: A weekly chase, done by hand, that nobody enjoyed on either side.

# Who it is for

<!-- Full only. One paragraph.
     Who does it help, and what can they do now that they could not before? -->

The person who looks after a team's timesheets, and the team itself. The administrator no longer compares lists or writes reminders. Each team member gets one clear note while the week is still open, saying how many hours are missing and which entries need a correction, so they can put it right before it reaches an invoice.

# Goals

<!-- Short and Full. Two to four short lines, each starting with "- ".
     What did success mean? -->

- Nobody compares timesheets by hand any more
- Nobody is reminded about a day they were on leave
- One email per person, with everything in it
- A doubtful entry is put in front of a person before the checks go on

# Decisions

<!-- Short and Full. A full description, one "## " title per decision.
     How did you tackle it? What did you choose, and what did you give up for it? -->

## Fair before firm
Nobody is chased for a public holiday or for leave they had already booked. The simple check, "eight hours a day, or you get an email", does exactly that, and it annoys people. So the workflow first works out what each person owes: the working days so far this week, less their holidays, vacation and days off. Only then does it compare.
point: Nobody is chased for a day they were away.

## One email per person, not one per mistake
Someone with five entries to correct does not need five emails. Everything about one person is gathered first: the hours they are short, and a table of each entry that needs attention. It goes out as a single message with their name on it. People who are up to date hear nothing.
slot: a reminder email with a made-up name and made-up entries
point: One note, read once, and the whole list is in it.

## Every problem arrives with its fix
The email tells each person what to do, not only what is wrong. It does not say "entry invalid": it shows the entry, the date, the job it was booked to, and the correction to make. Each rule is written together with the sentence that explains its fix.

The rules sit in one place, apart from the rest of the workflow, so a new one can be added without touching anything else.
point: A reminder a person can act on without asking what it means.

## A person is asked before anything doubtful goes ahead
The administrator has the last word on anything doubtful. Some entries are booked to a job that has no contract number or no client against it. The workflow does not guess, and it does not blame the person who logged the time. It emails the administrator the list, waits for their answer, and then reads those jobs again before it carries on.
point: When the data is in doubt, a person decides.

## Gentle on the systems it reads
A job the workflow has already looked up is remembered, so Jira is asked only about new ones, in small batches with a pause between them. Every timesheet entry is stored once, however many times the workflow runs.
point: It can run every morning without getting in anyone's way.

# What was built

<!-- Short and Full. A full description, one "## " title per main part.
     What did you actually make and do? -->

## The hours check
Each person's hours are compared with what they owed for the week so far. On Tuesday to Friday mornings a scheduled workflow gathers the team's members from Jira, and their logged hours and their time off from the time-tracking add-on, and works that out.
wide: ![The morning check as six steps: the team, their hours and their time off are gathered, short hours and faulty entries are found, and each person with something to fix gets one email](workflow.svg)

## The entry checks
Entries that break the client's rules are caught while the week is still open. Each timesheet entry is matched to its job, with the contract number and client that belong to it, and held in a database. Then every entry is run past the client's rules, and the ones that fail are marked.

## The reminder
Whoever is short on hours, has entries to correct, or both, gets one email that says so, and everyone else is left alone. The two results are brought together per person first.

## Two Jira boards, side by side
The same client has the issues from two separate Jira sites, their own and a customer's, held side by side in one database. A second workflow I built reads both, puts them into one common shape, and keeps a table that pairs each issue with its twin on the other board through a reference number they share. Every run carries its own number, so there is a record of when each issue was last seen.
slot: a drawing: two boards, and the table that pairs their issues

## One person, the whole chain
The client dealt with one person for all of it. The workflows, the rules, the database tables and the emails: I designed, built and verified them.

# Results

<!-- Short and Full. Numbers as "- 13 | sources found", and a sentence on
     where they come from. A recorded run, or what people said. -->

- Still in use | by the client today
- 4 | mornings a week, Tuesday to Friday
- 4 | systems joined: Jira, the time-tracking add-on, a database and email
- 1 | email per person, however many entries need fixing

It replaced a weekly check by hand and the reminders that followed it. The hours it gives back are the administrator's to count, so I leave that number to them.

# Limits and learnings

<!-- Full only. One paragraph.
     What can it not do yet, and what would you change? -->

Two things are next in line: a check that asks for a clearer note when a timesheet comment is too short to mean anything later, and carrying changes from one Jira board across to the other, which the pairing table was made for. What I learned, and would bring to the next client: a reminder is only as welcome as it is fair. Taking leave and holidays off first was more work than the check itself, and it is what makes the email worth reading.
