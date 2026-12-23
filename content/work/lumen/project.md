---
name: Lumen
does: Answers questions about your documents
stack: Python, FastAPI, React, OpenRouter
role: Design and build, alone
year: 2026
order: 1
ground: #17201d
ink: #e6eeea
link: Open Lumen | https://lumen-frontend-topaz.vercel.app/
tile: /prototype/lumen-cut.mp4
poster: /prototype/lumen-cut.webp
window: answer
wall: #dfe7e3
exhibit: cited
says: Ask about your own documents. Every answer comes back with the passages it was built from.
---

# Overview

<!-- Short and Full. Two or three sentences.
     What is it, in one breath? -->

Lumen answers questions about your own documents. Give it a PDF, a web page or a Google Drive folder, ask in plain words, and the answer comes back with numbered sources you can check. I designed, built and verified it end to end, and put it online.

# The problem

<!-- Short and Full. One paragraph.
     Why did this need to exist? What was the objective, and what was wrong
     or missing before it? -->

An answer you cannot check is not much use. An AI chat tool will answer almost anything, and it sounds just as sure when it is wrong. That is fine for a pub question. It is not fine when the question is about your own report, your own policy or a folder of papers you are responsible for. There you need two things: the answer has to come from those pages and nowhere else, and you have to be able to see which page.
slot: why you needed it yourself
point: An answer is only useful if you can check it.

# Who it is for

<!-- Full only. One paragraph.
     Who does it help, and what can they do now that they could not before? -->

Anyone who has more documents than time: a folder of reports, a long PDF, a handful of web pages. They can ask one question across all of them at once and get an answer in plain words. Under it they see which documents it came from, so they read one passage to check it, not forty pages to find it.

# Goals

<!-- Short and Full. Two to four short lines, each starting with "- ".
     What did success mean? -->

- Answers come from the documents you gave it, and from nowhere else
- Every answer shows where it came from
- One AI model going down does not stop the answers
- Asking a question costs nothing

# Decisions

<!-- Short and Full. A full description, one "## " title per decision.
     How did you tackle it? What did you choose, and what did you give up for it? -->

## Answers always carry sources
Lumen finds the passages in your documents that fit the question, and hands the AI those passages and nothing else. The AI is told to answer only from them, to put a number on every claim, and to say what is missing when the documents do not hold the whole answer.

What I gave up is the chatty assistant that knows a bit about everything. Ask Lumen something your documents do not cover and it is meant to tell you so. I would rather it said "not in here" than made something up.
slot: an answer with its numbers, and the sources listed under it
point: You never have to take its word for it.

## Free models, with a queue behind every question
Lumen runs on AI models that cost nothing to use. That keeps a question free to ask. The price is that free models get busy, change and disappear without notice.

So Lumen never depends on one of them. Each time it starts, it asks for the list of free models on offer that day. Your question goes to the model you picked. If that one cannot answer, the next one is asked, and the next. A small label under each answer names the model that wrote it, and marks it when it was not your first choice. If every one of them is busy, you get a plain sentence asking you to try again shortly, not a broken page.
widget: models
Switch one off and see who answers next.
point: Free to ask, and no single model to wait on.

## Built from plain parts, not a kit
There are ready-made kits for this kind of tool. I chose not to use one. The search inside Lumen is ordinary code that I designed and built: it cuts each document into overlapping passages along paragraph and sentence breaks, scores every passage by the words it shares with your question, counts rare words for more than common ones, and passes on the best six together with the passages either side of them.

What I gave up is search by meaning. Lumen matches words, so a question phrased very differently from the document can miss. What I got is a tool with one small server, nothing extra to host or pay for, and no step I cannot explain or change.
point: I can walk you through every step between your question and the answer.

# What was built

<!-- Short and Full. A full description, one "## " title per main part.
     What did you actually make and do? -->

## Three ways in
Drop a file: a PDF, a text file or a Markdown file. Paste a web address and Lumen reads the page. Or paste the link to a public Google Drive folder, and it reads the PDFs, Word files, Google Docs and text files inside, and tells you if any of them could not be read. Then ask across everything at once.
slot: a Drive folder link going in, and the "folder indexed" message that follows

## Every answer has its numbers
The claims in an answer carry numbers. Under the answer is a row of numbered sources, each with the name of its document. Hold the pointer over one to see the start of the passage. If the document came from Google Drive, press it and the original opens in a new tab.

## It survives a model failing
If one model is down, another takes over, and the label under the answer says which one wrote it.

## One person, the whole tool
The server, the search, the screen and the way it is put online: I designed, built and verified all of it, working with AI coding tools and checking what they produced.

## In use
slot: a recording of it in use

# Results

<!-- Short and Full. Numbers as "- 13 | sources found", and a sentence on
     where they come from. A recorded run, or what people said. -->

- 1 | person, from the idea to a tool online
- 2 days | from the first line saved to the first version online
- 3 | ways to bring documents in: a file, a web page, a Drive folder
- 5 | kinds of document read: PDF, Word, Google Docs, plain text, web pages
- 0 | paid for AI when you ask a question

These come from the tool itself and its history. Lumen has not been measured with real users yet, so there are no numbers here for time saved.

# Limits and learnings

<!-- Full only. One paragraph.
     What can it not do yet, and what would you change? -->

Lumen is a first version. It finds passages by the words they share with your question, not by what they mean, so search by meaning is the first thing I would add. It keeps nothing between visits and has no accounts, so saved documents and sign-in come next, along with a way to plug in your own paid model for the hours when every free one is busy. What I learned: the hardest fault was not in the AI. When every model failed at once, the browser showed a bare "network error" that pointed nowhere near the cause. Now that moment gives a plain message, and I build the failure message before I need it.
