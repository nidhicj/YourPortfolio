---
name: Research Agent
does: Reads up on a topic and checks its claims
stack: Python, LangGraph, FastAPI, PostgreSQL
role: Design and build, alone
year: 2026
order: 3
ground: #e3ebe6
drawing: claims
window: digest
exhibit: run
says: Seven claims matched to a real quote. Three we could not check, so we said so.
---

# Overview

<!-- Short and Full. Two or three sentences.
     What is it, in one breath? -->

Give it a topic and it does the reading: it searches, keeps the sources that help, summarises them and hands back a digest. Before the digest is written, every claim in it is held against the page it came from. What could not be checked is counted and reported, never passed off as checked.

# The problem

<!-- Short and Full. One paragraph.
     Why did this need to exist? What was the objective, and what was wrong
     or missing before it? -->

AI is good at reading a lot quickly, and just as good at sounding sure about something the source never said. A summary with one invented fact costs more time than it saves, because now every line has to be checked by hand. I wanted the reading done for me, and I wanted to know which lines I could lean on.
point: A summary is only useful if you know which parts to trust.

# Who it is for

<!-- Full only. One paragraph.
     Who does it help, and what can they do now that they could not before? -->

Anyone who has to read up on a subject and then put their own name to what they write about it. I built it for myself first. It gives me a digest of what was found, and a short brief for a post: an angle, three opening lines to choose from, and the two strongest facts, each with a link to its source. The writing stays with me.

# Goals

<!-- Short and Full. Two to four short lines, each starting with "- ".
     What did success mean? -->

- Every claim in a summary is held against the text it came from
- A claim with nothing behind it never reaches the digest
- What could not be checked is said plainly
- A whole run costs nothing, on free AI models

# Decisions

<!-- Short and Full. A full description, one "## " title per decision.
     How did you tackle it? What did you choose, and what did you give up for it? -->

## Two models, on purpose
One model writes the summary. A different one checks it, and it is given only the source text and the claims. A model asked to check its own work makes the same reading mistake twice, so the writer's model is taken off the checker's list before the check begins.

It costs one more AI request for every summary. I would rather pay that than have a model mark its own homework.
point: The one that checks is never the one that wrote.

## No quote, no pass
The checker has to copy out the words in the source that back each claim. Then ordinary code looks for those words in the source. If they are not there, the claim does not pass, whatever the checker said. A quote of one or two words proves nothing, so it does not count either.

This is strict. A true claim whose quote came back reworded is marked "partly supported" and not "supported". I chose to be wrong in that direction.
slot: a claim, the quote that backs it, and where the quote sits in the source
point: The last word is ordinary code, not another opinion from a model.

## Unchecked is not the same as checked
Sometimes the checker cannot answer: no model is free, or the answer is unusable. Those claims are counted as "unchecked" and reported with the run. They are never quietly counted as passed.

The run reads less neatly for it. It is also the reason the other numbers can be believed.
point: If it was not checked, the report says so.

## Free models, so failure is planned for
The whole thing runs on free AI models. They are slow, they are limited to a few dozen requests a day, and they are withdrawn without warning. So no step depends on one model: if the first cannot answer, the next one is asked, and a model that has just failed is left alone for a while.

I gave up speed. A run takes minutes, not seconds. In return a run costs nothing, and a model disappearing does not stop it.
point: Built to finish the job on a bad day.

## A brief, not a finished post
It would have been easy to let it write the whole article. It hands over the material and stops: the angle, the opening lines, the facts and their links. A fact is only allowed in if its link is one of the sources this run actually read.
point: It does the reading. The writing keeps its author.

# What was built

<!-- Short and Full. A full description, one "## " title per main part.
     What did you actually make and do? -->

## From a topic to a digest
It turns the topic into a handful of angles, then searches the web, arXiv, Hugging Face and GitHub for each one. Every page is scored against what was asked, and the weak ones are dropped. The same article found twice is caught before any AI request is spent on it: by its address, by its title, and by its meaning. What is left is summarised, checked, and written up as a digest and a post brief.

## How the workers split up
Each angle gets its own worker, and the workers run side by side. A supervisor collects what they bring back. An angle that comes back too thin is sent out once more. A worker that fails does not stop the others.
slot: a diagram: one worker per angle

## A record of every run
Every run is kept in a database: the sources, their scores, the summaries, and each verdict with its quote. The summaries are never edited after the check, so the checker's own work can be read back and marked by hand.

## Two ways to run it
From the command line, or from a web page that shows the run step by step as it happens.
slot: the web page during a run

## Checks on the agent itself
More than 200 automated checks run without the internet and without spending an AI request. They cover the rules on this page: an invented quote lowers the verdict, the checker never gets the writer's model, and a failed check leaves claims unchecked.

I designed, built and verified all of it, working with AI coding tools and checking what they produced.

# Results

<!-- Short and Full. Numbers as "- 13 | sources found", and a sentence on
     where they come from. A recorded run, or what people said. -->

## One recorded run
- 13 | sources found
- 5 | kept
- 11 | claims checked
- 7 | backed by a real quote
- 4 | partly supported
- 3 | left unchecked
- 22 | AI requests
- under 8 min | start to finish
- $0 | on free models

From one live run, recorded on 10 December 2026, on the topic "sim-to-real transfer for robot grasping". No claim was found unsupported in this run, so none was dropped.

# Limits and learnings

<!-- Full only. One paragraph.
     What can it not do yet, and what would you change? -->

It is still in progress, and the numbers above are from one run, not an average. Three claims in that run went unchecked, because no free model was available for one check. Its search is narrow: a run reads about a dozen pages, and most of them are research papers. Widening it to news, reference and the general web is the work under way now, starting with a test of the search on its own, marked against my own judgement before any model is involved. What I learned: how much it reads sets the limit long before the choice of model does. So the next thing to improve is the search, and I will measure it first.
