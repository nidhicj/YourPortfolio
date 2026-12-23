---
name: Check-in Agent
does: Sends emails on time and reads the replies
stack: Python, Gmail API, GitHub Actions, SQLite
order: 4
ground: #f1e8d0
drawing: ticks
window: checkin
exhibit: day
---

# Overview

<!-- Short and Full. Two or three sentences.
     What is it, in one breath? -->

# The problem

<!-- Short and Full. One paragraph.
     Why did this need to exist? What was the objective, and what was wrong
     or missing before it? -->

# Who it is for

<!-- Full only. One paragraph.
     Who does it help, and what can they do now that they could not before? -->

# Goals

<!-- Short and Full. Two to four short lines, each starting with "- ".
     What did success mean? -->

# Decisions

<!-- Short and Full. A full description, one "## " title per decision.
     How did you tackle it? What did you choose, and what did you give up for it? -->

# What was built

<!-- Short and Full. A full description, one "## " title per main part.
     What did you actually make and do? -->

## No server
It wakes every 15 minutes, does its job and goes back to sleep.

## Never twice
A late run cannot send the same email again.

# Results

<!-- Short and Full. Numbers as "- 13 | sources found", and a sentence on
     where they come from. A recorded run, or what people said. -->

- 96 | chances to run each day
- 46 | automated tests
- 5 days | on its schedule

## It ran for real
Five days in August 2026, with one user: me.

## A week of it
slot: five days of emails and replies

# Limits and learnings

<!-- Full only. One paragraph.
     What can it not do yet, and what would you change? -->

## The reply that came three days late
It is now filed under the day it answers.
slot: the story, in your words
point: Found with a real reply, not a test.
