---
name: AutoDoc
does: Writes the guide while you do the task
stack: Chrome extension, TypeScript, NestJS, Next.js, Python, FastAPI, Gemini, Docker
role: Design and build, alone
year: 2025–2026
order: 2
ground: #dfe6ee
tile: /prototype/autodoc-cut.mp4
poster: /prototype/autodoc-cut.webp
window: guide
exhibit: recording
says: Do it once. We were watching, and the guide is already written.
---

# Overview

<!-- Short and Full. Two or three sentences.
     What is it, in one breath? -->

You do a task once in your browser, and a step-by-step guide writes itself: a picture and a plain instruction for every step. What you type is never copied into the record. It is a working prototype of a hard idea, and I designed, built and verified every part of it on my own.

# The problem

<!-- Short and Full. One paragraph.
     Why did this need to exist? What was the objective, and what was wrong
     or missing before it? -->

Every team has someone who knows how a thing is done, and a document that was meant to explain it. Writing that document is slow: do the task, stop, take a screenshot, crop it, paste it, write a sentence, and again for the next click. So it is written late, or not at all, and it is out of date the first time a screen changes. The doing is the easy part. I wanted the doing to be enough.
point: The person who knows the task should only have to do it.

# Who it is for

<!-- Full only. One paragraph.
     Who does it help, and what can they do now that they could not before? -->

Anyone who is asked "how do I do that?" more than once: the person who sets up new colleagues, the support agent who walks customers through the same screens, the one in the office who knows the booking system. They press Start, do the task as they always do, and press Stop. A guide is waiting, and all that is left is to read it through and change a word here and there.

# Goals

<!-- Short and Full. Two to four short lines, each starting with "- ".
     What did success mean? -->

- Do the task once, and get a guide with a picture and an instruction for every step
- A step is something the person did, not every flicker of the page
- What a person types stays out of the record
- A guide still comes out on a day when the AI does not answer

# Decisions

<!-- Short and Full. A full description, one "## " title per decision.
     How did you tackle it? What did you choose, and what did you give up for it? -->

## How it knows a step
This was the hard part. A recorder that takes a picture on every click gets the page half-drawn: the menu not yet open, the result not yet loaded. So AutoDoc waits. After a click it watches the page, and takes the picture only when the page has stopped changing. Typing counts as one step, taken when you stop, not one per letter. A box that pops up is a step. So is a new page, and so is coming back to the tab.

Some pages never stop changing. For those it waits a moment longer and then takes the picture anyway, because a late picture is better than none. What I gave up is speed: every picture is a little behind your hand, by design.
slot: the same click, caught too early and caught when the page had settled
point: A step is what you see once the page has finished answering.

## It notes that you typed, never what
When you type into a box, the recorder keeps where you typed and how many characters. It does not keep the words. A password, a customer's name, a card number: none of it goes into the record of the step.

It costs something. The guide cannot tell the reader what to type unless you add it yourself in the editor. I would rather you add a sentence than have to take one out.
point: The safest place to stop a private detail is before it is written down.

## The AI writes, and the guide does not wait for it
An AI looks at each picture, at what was clicked, and at the three steps before it, and writes one or two plain sentences: "Click Save to keep your changes."

AI services have bad days. So there are three ways for a step to get its sentence. The first AI is asked. If it does not answer, a second one is. If neither does, the step gets a plain line built from the click itself: Click "Save". It reads less well, and it is always there.
point: A plain guide today is worth more than a perfect one that never arrives.

## The writing happens behind the scenes
When you press Stop, the guide exists straight away. The pictures and the sentences are filled in by a separate worker in the background, so the recorder and the screen never hang while an AI is thinking.

That is more moving parts than doing it all in one go: a queue, and a worker to empty it. I took the extra parts so that stopping a recording feels instant.
point: Nobody waits on a spinning wheel to get their own work back.

## The browser makes the PDF
I did not build a PDF maker into the server. The guide is laid out as a page made for paper, with every picture packed inside it, and it opens the browser's own print window. From there it is saved as a PDF or sent to a printer.

It is one more click for the reader, and there is no PDF file to hand out by a link. In return there is far less to run and to keep working.
point: Use what the browser already does well.

# What was built

<!-- Short and Full. A full description, one "## " title per main part.
     What did you actually make and do? -->

## Show it once
A Chrome extension with two buttons: Start Recording and Stop Recording. In between it follows the tab you are looking at: clicks, typing, scrolling, pop-ups, new pages. Each picture is sent to storage the moment it is taken. If the connection drops, pictures wait in a queue and are sent again. If the browser puts the extension to sleep in the middle of a task, the recording picks up where it was.
slot: a short clip: Start, three clicks on a real website, Stop

## The guide writes itself
A server takes the recording and turns it into a guide: one step for each picture, in order, each with its sentence. Pictures are shrunk before they are kept, so a long task does not become a heavy guide.

## The last word is yours
A web app lists your guides and opens any one of them for editing. Change the title, reword a step, delete the step where you clicked the wrong thing, save.
slot: the editor, with one step being reworded

## What it hides
Screenshots show more than the task. So there is a screen that takes one screenshot, reads the text in it, and lists the personal details it found, such as names, email addresses, phone numbers and card numbers, each with how sure it is. You see what a guide would give away before anyone else does. Blurring those details in the picture is the next piece: the blur itself is built, and what remains is placing it exactly over each detail.
slot: one screenshot, and the list of personal details found in it

## Out comes a guide
Three ways out: a page made for printing, which the browser saves as a PDF; a plain web page; and a Markdown file for a wiki or a help centre.

## The finished guide
slot: the print-ready page for one recorded task, from top to bottom

## One person, all of it
The extension, the server, the background worker, the AI service, the editor, and the setup that starts all of them together with one command: I designed, built and verified each part, working with AI coding tools and checking what they produced.

# Results

<!-- Short and Full. Numbers as "- 13 | sources found", and a sentence on
     where they come from. A recorded run, or what people said. -->

- 1 | person, from the browser extension to the finished guide
- 5 | parts joined into one line: recorder, server, background worker, AI writer, editor
- 3 | ways for a step to get its sentence, so an AI outage never leaves it blank
- 3 | ways to take a guide out: print-ready page, web page, Markdown
- 0 | typed words kept in the record of a step

These come from how the prototype is built. When a team uses it, the numbers here will be theirs: guides written, hours saved.

# Limits and learnings

<!-- Full only. One paragraph.
     What can it not do yet, and what would you change? -->

AutoDoc is a working prototype: the whole path runs, from the first click to a guide you can print. It lives in Chrome and follows what happens inside a browser tab, which is where most office work is done. To take it to a team, the next steps are clear: finish the blur, so a detail that is found is also hidden in the picture, add accounts for a team, and put it online. What I learned: the AI was the easy part. Deciding when a step has really finished took far longer, and it is what makes the guide worth reading.
