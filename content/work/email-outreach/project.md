---
name: Email Outreach
does: Sends a sales team's outreach emails and shows who read them
stack: n8n, Google Sheets, Gmail, Supabase (PostgreSQL, Edge Functions), Next.js, TypeScript
role: Design and build, for a client
group: automations
year: 2025–2026
order: 6
ground: mat6
says: Sent at nine, bounces checked at ten. Nobody hears from us twice.
---

# Overview

<!-- Short and Full. Two or three sentences.
     What is it, in one breath? -->

A sales team adds a lead to their spreadsheet, and the email goes out by itself, addressed to that person by name. Afterwards they can see who opened it, who clicked and which addresses bounced. It replaced sending by hand from the same spreadsheet, with no view of what happened next. The client still uses it today.

# The problem

<!-- Short and Full. One paragraph.
     Why did this need to exist? What was the objective, and what was wrong
     or missing before it? -->

Outreach run from a spreadsheet is slow, and it is blind. Someone copies a name, pastes an email, presses send, and moves to the next row. After that there is silence: nobody can say who opened the email, who clicked through, or which addresses were dead. The team wanted the sending taken off their hands and, for the first time, a view of what happened next.
point: The sending done for them, and the silence after it gone.

# Who it is for

<!-- Full only. One paragraph.
     Who does it help, and what can they do now that they could not before? -->

A sales team that keeps its leads in a spreadsheet and wants to keep it that way. They add a row and the email goes out on the next run. They open one private page and see who opened, who clicked and how each campaign is doing. A dead address is marked in their own sheet, next to the lead it belongs to.

# Goals

<!-- Short and Full. Two to four short lines, each starting with "- ".
     What did success mean? -->

- New leads are emailed without anyone pressing send
- Nobody receives the same email twice
- The team can see opens, clicks and bounces in one place
- A tracked link can never be turned against the people who receive it

# Decisions

<!-- Short and Full. A full description, one "## " title per decision.
     How did you tackle it? What did you choose, and what did you give up for it? -->

## The spreadsheet stays where the team works
The team keeps working in the Google Sheet they already had, and it now tells them what happened: the time each email went out, and a note when one bounced. I built the workflow around that sheet, so it reads from it and writes back to it.

A new tool with its own lead list would have looked more impressive. This way there was nothing new to learn.
slot: a lead sheet with made-up names, before and after a run
point: The team kept their spreadsheet. It started answering back.

## Nobody gets the same email twice
A lead hears from the team once. A row is written to only if it has an address and has not been contacted yet. Once the email is sent, the row is marked, and the next run passes over it.

It is a small rule, and it is the one a sales team cares about most: a lead who hears the same pitch twice stops reading.
point: One lead, one email.

## An open rate the team can believe
The team can trust the open rate they see. Some mail apps load an email's pictures on their own, before any person has looked. Counted plainly, that makes an open rate look better than it is. So every open that looks like one of these is flagged, and the dashboard can leave them out with one tick.

Each message's first open is counted once, inside the database, so two opens arriving at the same moment are never miscounted.
point: A number worth acting on, not a flattering one.

## Links that cannot be misused
The people who receive the emails are safe to click. To count a click, a link has to pass through a small service on its way to the real page. Left open, a service like that can be used by a stranger to send people anywhere. Mine forwards only to a short list of approved sites, and to nowhere at all if the list is empty.

The service that counts opens is just as careful: it gives the same answer to every request, so nobody can use it to find out which messages exist.
point: The tracking serves the team and nobody else.

## Bounces are found, not guessed
The team does not have to look for bounced emails. An hour after the sending run, a second workflow looks through the mailbox for delivery failures. When it finds one, it marks that lead in the sheet and in the database.
point: A dead address shows up next to the lead, without anyone checking the mailbox.

# What was built

<!-- Short and Full. A full description, one "## " title per main part.
     What did you actually make and do? -->

## The sending run
New leads get their email without anyone pressing send. A scheduled workflow reads the lead sheet and picks the rows that are new. It greets each person by first name and names their company, gives the message a private code of its own, adds the means to count opens and clicks, and sends it. Then it writes the time back to the sheet and the database.
wide: ![The whole run as six steps: every morning the new leads are picked from the sheet and emailed, opens and clicks are noted, bounces are found an hour later, and the team sees it all in one place](workflow.svg)

## The bounce check
Dead addresses are marked for the team. A second scheduled workflow goes through the sent emails, finds any that came back undelivered, and marks them.

## Open and click counting
Each message has its whole story in one row: sent, opened, clicked. Two small services write it. One notes when an email is opened. The other notes a click and passes the reader on to the page they wanted.

## The results dashboard
The team sees how outreach is going on one private page, behind a password. It shows emails sent, opens, clicks and the rates for both, a chart of each day, and a table of every message. The team can narrow it by date, by campaign and by the recipient's company domain, and download what they see as a spreadsheet file.
slot: the dashboard with made-up numbers

## One person, the whole chain
The client dealt with one person for all of it. The workflows, the database, the two counting services and the dashboard: I designed, built and verified them.

# Results

<!-- Short and Full. Numbers as "- 13 | sources found", and a sentence on
     where they come from. A recorded run, or what people said. -->

- Still in use | by the client today
- 2 | scheduled runs: sending at nine, the bounce check at ten
- 4 | systems joined: the lead sheet, the mail server, the mailbox and the database
- 1 | page that shows opens, clicks and bounces

It replaced sending by hand, and not knowing what happened afterwards. The counts of emails, opens and clicks are the client's, and stay with them.

# Limits and learnings

<!-- Full only. One paragraph.
     What can it not do yet, and what would you change? -->

Next in line is a do-not-contact list that is checked before every send; the database already has a place for it. What I learned, and would bring to the next client: agree on what counts as an open before building the page that reports it. Some opens are made by mail apps and not by people, and a team can only trust the number once those are set apart.
