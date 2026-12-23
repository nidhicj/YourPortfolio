---
name: Health Coach Platform
does: Gives a health coach their evenings back
stack: Python, FastAPI, PostgreSQL, Next.js, TypeScript, OpenRouter
role: Sole engineer, for a client
year: 2026
order: 0
ground: #e6ebe3
window: summary
says: Notes drafted, briefs ready. Nobody sends a word until the coach has read it.
---

# Overview

<!-- Short and Full. Two or three sentences.
     What is it, in one breath? -->

A complete practice in one app for a health coach who works alone: clients, sessions, check-ins, diet charts, payments. AI writes the first draft of every summary and brief, and the coach has the last word on each one. I took it from a first conversation to a working product, on my own.

# The problem

<!-- Short and Full. One paragraph.
     Why did this need to exist? What was the objective, and what was wrong
     or missing before it? -->

A health coach is paid for the hour with a client. The hours around it are free: preparing, writing up what was agreed, chasing check-ins, answering "what did we say again?" in a chat app late at night. AI can take most of that writing. But this is someone's health, and one wrong sentence sent in the coach's name can cost a client's trust. The coach who came to me wanted the time back without handing over the judgement.
point: The time back, and the judgement kept.

# Who it is for

<!-- Full only. One paragraph.
     Who does it help, and what can they do now that they could not before? -->

Independent health coaches in India: nutritionists, dietitians and wellness coaches with their own clients and no clinic behind them. They open a session and the brief is already there. They close it and the write-up is waiting for a quick read. Their clients stop scrolling through old chats to find the plan: it is in one place, along with what they promised to do and how they are getting on.

# Goals

<!-- Short and Full. Two to four short lines, each starting with "- ".
     What did success mean? -->

- A coach with 20 clients runs the whole practice here, not in a chat app
- A client only ever hears from their coach, never from a machine
- Health details are as safe as a client would expect them to be
- A bad day for the AI is never a bad day for the coach

# Decisions

<!-- Short and Full. A full description, one "## " title per decision.
     How did you tackle it? What did you choose, and what did you give up for it? -->

## The AI drafts, the coach sends
The brief before a session, the summary after it and the list of what the client agreed to do all arrive as drafts. The coach reads, changes what needs changing, and sends.

It would have been easy to let the AI send these itself and call it automation. I chose the version a coach can put their name to. It costs them a few minutes a session, and it is why they can trust the rest.
slot: an AI draft being edited before it is sent
point: The client hears the coach's voice, every time.

## It keeps working when the AI does not
AI services go down, and they change without warning. So a request never depends on one of them: if the first cannot answer, the next one does.

Every answer is checked before the coach sees it. If it is not right it is asked for again, and if it is still not right the coach is told plainly and carries on by hand. Nobody is left looking at a spinning wheel before a session.

The companies that run the AI are instructed not to train on what clients tell their coach, and not to keep it.
widget: models
point: The coach's day never waits on a machine.

## Private means private
People tell a health coach things they tell no one else. Personal details are locked before they are stored, so a stolen copy of the database is unreadable. They stay out of the system's logs. And when a client asks to be forgotten, they are deleted, not hidden.

It makes a few things slower to build. That was an easy trade.
point: Built for the day someone asks "where is my data?"

## One coach never sees another's clients
The platform is built for many coaches at once, and each one sees only their own practice. Ask for a client who belongs to someone else and the answer is the same as for a client who does not exist. This was in the design from the first week, not left for later.
slot: a diagram: two coaches, and the wall between their clients

## Every coach brings their own formula
A tool like this usually hands a coach a fixed list of textbook formulas for calories, protein, carbohydrate and fat. A good coach has their own way of working these out, and it is part of what their clients pay for.

So here the coach writes the formula. They use the client's own measurements, add their own numbers, and build it up step by step. They save it under a name, apply it to any client, and adjust it whenever their thinking moves on. Every result is kept with the values that went in and the steps that led to it, so there is always an answer to "where did this number come from?"

It is also safe. A formula is checked piece by piece and can only ever do arithmetic, whatever is typed into it.
slot: a coach's formula, and the targets it gives for one client
point: Their method, not mine. Written once, kept on record, open to change.

## Nothing important lives in my head
Every large choice is written down: what was chosen, what else was on the table, and what it costs. Whoever works on this next, or the client themselves, can read why it is the way it is.

# What was built

<!-- Short and Full. A full description, one "## " title per main part.
     What did you actually make and do? -->

## For the coach
One screen for the whole practice. A list of clients, each with their sessions and notes. Drafts of briefs and summaries, ready to read. A board of what every client has promised to do. Check-ins, meal logs, diet charts, supplement notes. A calendar that stays in step with Google Calendar.
slot: the client list and a session, with made-up clients

## For the client
A place of their own that shows what they agreed to do. Someone who is only enquiring gets a simple page too: they fill in a form, upload their reports and pay, before the coach has spent a minute on them.
slot: the intake form on a phone

## For peace of mind
Sign-in with Google. Payments that go straight to the coach's own account, never through the platform. Uploads that are checked before they are let in. Encrypted backups, with a restore that has been tried and works.

More than a thousand automated checks run before any change is allowed in, so a new feature cannot quietly break an old one.

## One person, the whole product
The plan, the database, the server, the screens, the AI, the security and the way it is put online: I designed, built and verified all of it, working with AI coding tools and checking what they produced. A client talks to one person who knows every part.

# Results

<!-- Short and Full. Numbers as "- 13 | sources found", and a sentence on
     where they come from. A recorded run, or what people said. -->

- 1 | engineer, from the first conversation to a working product
- Under 8 months | from an empty folder to a complete practice app
- 3 | kinds of people served: the coach, the client, and someone just enquiring
- 0 | ways for an AI to reach a client without the coach
- 1,000+ | automated checks before any change goes in

It has not opened to clients yet. When it does, the numbers here will be the coach's: hours saved, clients kept.

# Limits and learnings

<!-- Full only. One paragraph.
     What can it not do yet, and what would you change? -->

The product is built, and opening to its first coaches is the next step. The hours it saves will be theirs to count, so I leave that number to them. Two things are next in line: the screen for the formula builder, whose engine is already done, and carrying the lock on personal details over to health measurements as well. What I learned: decide how private data is protected before the first client's details arrive. The lock went in while the product was still empty, and that is what made it easy.
