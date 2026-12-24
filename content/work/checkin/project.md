---
name: Check-in Agent
does: Sends emails on time and reads the replies
stack: Python, Gmail API, GitHub Actions, SQLite
role: Design and build, alone
year: 2026
order: 4
ground: mat5
drawing: ticks
window: checkin
exhibit: day
says: We wake every fifteen minutes. The email still goes once, and every reply is filed under its own day.
---

# Overview

<!-- Short and Full. Two or three sentences.
     What is it, in one breath? -->

An agent that sends check-in emails on time, reads the replies and keeps the record straight. It runs by itself on a schedule, with no server to look after, and it cost nothing to run. I built it for my own use and ran it on myself first.

# The problem

<!-- Short and Full. One paragraph.
     Why did this need to exist? What was the objective, and what was wrong
     or missing before it? -->

Plenty of automations work in the demo. Then a job runs late and an email goes out twice, a reply is missed, or the AI behind it is switched off by the company that runs it, and nobody notices until a customer does. I wanted a daily check-in by email that I could leave alone: a note in the morning, a question in the evening, my answer read and recorded. Sending an email is the easy part. The work is sending the right one, once, on a day when something has gone wrong.
point: The demo is the easy day.

# Who it is for

<!-- Full only. One paragraph.
     Who does it help, and what can they do now that they could not before? -->

Anyone who needs a regular email to go out and the answers to come back as a record: a coach checking in on clients, a manager collecting a daily update, a business that owes its customers a follow-up. I was the first, and I ran it on myself. The person on the receiving end gets an email in the same hour each day, answers with a tap or a line in their own words, and hears back that it was understood. The person who owns it has no server to look after and no bill to watch.

# Goals

<!-- Short and Full. Two to four short lines, each starting with "- ".
     What did success mean? -->

- Every email arrives in its hour, and only once
- Every reply is understood and filed under the right day
- A bad day for the AI still ends with an answer
- No server to look after, and nothing to pay

# Decisions

<!-- Short and Full. A full description, one "## " title per decision.
     How did you tackle it? What did you choose, and what did you give up for it? -->

## No server to look after
I did not rent a machine to keep running. A scheduler wakes the agent every 15 minutes. It does its job and stops. What it knows is kept in one small file, saved again after every run that changed something.

What I gave up is an exact alarm: a shared scheduler can run late. So the agent never trusts the alarm. It reads the real clock in the person's own time zone, summer time included, and sends inside an hour-long window. A late wake still lands in the right hour.
point: Nothing to rent, nothing to patch, nothing to renew.

## Once means once
Waking 96 times a day means several wakes fall inside every window. So each email is ticked off for the day as soon as it has gone, and every later wake sees the tick and moves on. Runs wait their turn, so two can never work at once. Each reply is remembered too, so none is read twice.
point: It can wake as often as it likes. The email goes once.

## Plain code where it can, AI where it must
The evening email carries buttons. A tap opens a reply that is already filled in, ready to change and send. Those replies are read by ordinary code: no AI, nothing to guess. A reply written freely goes to an AI, which turns it into the same record. When it is not sure what was meant, it says so and asks, and does not guess.

The counting is ordinary code too. The AI is handed the record and writes the words.
point: The AI writes the words. It never does the counting.

## It keeps working when the AI does not
The agent uses free AI models, and free models are retired without warning. So once a day it checks that its model is still there. If it is not, it moves to the next one on its list and emails me to say so. It does the same when a model fails in the middle of the day, or sends back something that is not an answer.

If no model answers at all, a tapped reply is still recorded, because reading it never needed AI. The person still gets a plain confirmation.
point: The record is kept whether or not the AI turns up.

## It knows when to stop
One email per slot, never more. After one missed day it says so plainly. After four days of silence it sends one short email, then waits until the person writes back.
point: An automation that nags gets filtered. This one waits.

## The reply that turned up three days late
On the first day I answered the evening email, then filed my answer away, out of the inbox. The agent was only looking in the inbox. It never saw the reply.

Later that week I found the gap and widened the search. The agent then found the reply, three days late, and filed it under the day it found it. Day four's own answer was written over by day one's.

I fixed it that afternoon. A reply is now filed under the day it was sent, however late it is found. The agent keeps every email it sends and every reply it reads, so I put both days back from the originals. That exact case is now one of the checks that run before every wake.
slot: a drawn timeline: a reply sent on day one, found on day four, filed back under day one
point: Found with a real reply, not a test.

# What was built

<!-- Short and Full. A full description, one "## " title per main part.
     What did you actually make and do? -->

## No server
It wakes every 15 minutes, does its job and goes back to sleep. Before each wake does anything, 46 automated checks run. If one fails, the agent stays asleep and nothing is sent.

## Never twice
A late run cannot send the same email again. A repeated one cannot either.

## The emails
A note in the morning. A check-in in the evening, with buttons to answer it. A look back at the week on Sunday. A confirmation after every reply. Each one is written from the record so far, and each is a designed email, made to be read at a glance.
slot: an evening email with made-up entries and its reply buttons

## Reading the replies
A tap, a line typed on a phone, a reply that lands outside the original conversation: each one is found, read and filed under its day.

## A record of everything
Every email out and every reply in is kept. The run notes say what happened at each step and never repeat what was written. When something looks wrong, the answer is in the record.

## One person, the whole thing
The schedule, the emails, the reading of replies, the AI and the checks: I designed, built and verified all of it, working with AI coding tools and checking what they produced.

# Results

<!-- Short and Full. Numbers as "- 13 | sources found", and a sentence on
     where they come from. A recorded run, or what people said. -->

- 5 days | on its own schedule
- 96 | chances to run each day
- 46 | automated checks before every run
- 0 | servers to look after
- $0 | to run

From the project's own history: August 10 to 14, 2026, one day of setting up and four of daily check-ins. When a team uses it, the numbers here will be theirs: emails sent on time, replies read.

## It ran for real
Five days in August 2026. I ran it on myself first. Real things went wrong that week: a model sent back nothing, a reply was filed before the agent looked, another was found days late. The agent handled it, or I fixed it the same week.

## A week of it
slot: five days of emails and replies

# Limits and learnings

<!-- Full only. One paragraph.
     What can it not do yet, and what would you change? -->

It serves one person today. Serving a team is the next step: one schedule and one record for each person. What I learned is what I would bring to a client's automation. Run it on real mail before calling it done, because the faults that matter only show up there. Keep every message, so a mistake can be put right and not just stopped. And turn each fault into a check that runs for ever after.
