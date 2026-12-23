---
name: Email Outreach
does: Sends a sales team's outreach emails and shows who read them
stack: n8n, Google Sheets, Gmail, Supabase (PostgreSQL, Edge Functions), Next.js, TypeScript
role: Design and build, for a client
group: automations
year: 2025–2026
order: 6
ground: #f0e4dd
says: Sent at nine, bounces checked at ten. Nobody hears from us twice.
---

# Overview

<!-- Short and Full. Two or three sentences.
     What is it, in one breath? -->

A client's sales team sent outreach emails by hand from a spreadsheet of leads, and never knew who had read them. Now a scheduled workflow writes to each new lead by name, records who opened and who clicked, and marks the addresses that bounced. The client still uses it today.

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
The team already had their leads in a Google Sheet, so I built around it. The workflow reads the sheet, and writes back what it did: the time each email went out, and a note when one bounced.

A new tool with its own lead list would have looked more impressive. This way there was nothing new to learn.
slot: a lead sheet with made-up names, before and after a run
point: The team kept their spreadsheet. It started answering back.

## Nobody gets the same email twice
A lead is written to only if the row has an address and has not been contacted yet. Once the email is sent, the row is marked, and the next run passes over it.

It is a small rule, and it is the one a sales team cares about most: a lead who hears the same pitch twice stops reading.
point: One lead, one email.

## An open rate the team can believe
Some mail apps load an email's pictures on their own, before any person has looked. Counted plainly, that makes an open rate look better than it is. So every open that looks like one of these is flagged, and the dashboard can leave them out with one tick.

Each message's first open is counted once, inside the database, so two opens arriving at the same moment are never miscounted.
point: A number worth acting on, not a flattering one.

## Links that cannot be misused
To count a click, a link has to pass through a small service on its way to the real page. Left open, a service like that can be used by a stranger to send people anywhere. Mine forwards only to a short list of approved sites, and to nowhere at all if the list is empty.

The service that counts opens is just as careful: it gives the same answer to every request, so nobody can use it to find out which messages exist.
point: The tracking serves the team and nobody else.

## Bounces are found, not guessed
An hour after the sending run, a second workflow looks through the mailbox for delivery failures. When it finds one, it marks that lead in the sheet and in the database.
point: A dead address shows up next to the lead, without anyone checking the mailbox.

# What was built

<!-- Short and Full. A full description, one "## " title per main part.
     What did you actually make and do? -->

## The sending run
A scheduled workflow reads the lead sheet and picks the rows that are new. It greets each person by first name and names their company, gives the message a private code of its own, adds the means to count opens and clicks, and sends it. Then it writes the time back to the sheet and the database.
slot: a drawn flow of the sending run, from sheet to inbox and back

## The bounce check
A second scheduled workflow goes through the sent emails, finds any that came back undelivered, and marks them.

## Open and click counting
Two small services. One notes when an email is opened. The other notes a click and passes the reader on to the page they wanted. Both write to one database, so each message has its whole story in one row.

## The results dashboard
A private page behind a password. It shows emails sent, opens, clicks and the rates for both, a chart of each day, and a table of every message. The team can narrow it by date, by campaign and by the recipient's company domain, and download what they see as a spreadsheet file.
slot: the dashboard with made-up numbers

## One person, the whole chain
The workflows, the database, the two counting services and the dashboard: I designed, built and verified all of it.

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
