---
name: Confluence Move
does: Moves a team's pages and files from one Confluence site to another
stack: Postman, Newman, Node.js, Confluence Cloud REST API, PowerShell
role: Design and build, for a client
group: automations
year: 2026
order: 8
ground: mat3
says: Every page carried across, files and all. Run it twice and nothing is doubled.
---

# Overview

<!-- Short and Full. Two or three sentences.
     What is it, in one breath? -->

A team moves a whole Confluence space, its pages and the files attached to them, to a different Confluence site from a double-click, and can run it again whenever the pages change. By hand that is one page at a time: copy the text, download each file, upload it again on the other side. I built the tool for a client. The client still uses it today.

# The problem

<!-- Short and Full. One paragraph.
     Why did this need to exist? What was the objective, and what was wrong
     or missing before it? -->

Two Confluence sites do not talk to each other. Moving a space between them by hand is dull, and it is easy to get wrong: a page missed, a picture left behind, an older copy pasted over a newer one. And a move is rarely done once. Pages keep changing on the old site while people settle into the new one, so the whole job comes round again.
point: A job nobody wants to do once, and that has to be done more than once.

# Who it is for

<!-- Full only. One paragraph.
     Who does it help, and what can they do now that they could not before? -->

A team that keeps its knowledge in Confluence and has to bring it to a new home, and the one person who would otherwise spend days copying. They fill in where the pages come from and where they go, double-click, and read the log when it finishes. They need no programming, and no help from me, to run it again next month.

# Goals

<!-- Short and Full. Two to four short lines, each starting with "- ".
     What did success mean? -->

- Every page in the space is carried across, with its files
- Running it a second time never creates a second copy
- Someone who is not a programmer can run it
- If something fails, the log says which page and why

# Decisions

<!-- Short and Full. A full description, one "## " title per decision.
     How did you tackle it? What did you choose, and what did you give up for it? -->

## Safe to run again
Running it a second time never makes a second copy. Before it writes anything, the tool looks for a page with the same title on the new site. If there is none, it creates the page. If there is one, it updates that page as a new version, and the old version stays in the page's history.

Files are treated the same way. A file that is already attached is replaced with a new version of itself, not added again under a different name.

A one-shot copy would have been quicker to build. This one can be run every week until the old site is switched off.
slot: a drawing: first run creates, second run updates, nothing is doubled
point: Run it once or ten times, and the new site holds one copy of everything.

## It checks its own work
The person running it can trust a finished run. After each page is updated, the tool reads it back from the new site to confirm the change arrived, and at the end it reports plainly if any file did not make it.
point: It does not say "done" until it has looked.

## One page in trouble never stops the move
The rest of the space is carried across even when one page gives trouble. If the new site reports that a page changed while it was being updated, the tool reads the page's latest version and tries once more. If the page still cannot be written, the tool moves on to the next one, and the log shows what happened to it.
point: One awkward page does not cost the team the others.

## Built for the person who runs it
The person who runs it needs no programming: it starts with a double-click on a Windows computer. It checks that what it needs is installed, sets up its own folders, and asks for the four things it has to know: the two sites and the sign-in for each. Every run writes a log named with its date and time.
slot: the start window asking for the two sites, with made-up addresses
point: Handing over a tool means handing over the running of it too.

# What was built

<!-- Short and Full. A full description, one "## " title per main part.
     What did you actually make and do? -->

## The page mover
Every page in the space is carried across, however many there are. A set of scripted steps, built in Postman, lists them and takes them one by one: read the page, find or create its twin on the new site, bring the content across, and confirm it.
wide: ![The move as six steps: a double-click starts it, every page is listed, each is read on the old site and matched on the new one, its text and files are brought across, and the whole space ends up on the new site](workflow.svg)

## The file carrier
Pictures, documents and anything else attached to a page travel with it. A small runner program drives the steps and handles what they cannot: files. It saves each attached file as it is downloaded and uploads it to the matching page on the new site.

## The double-click package
A folder the client can keep: the launchers, a short guide, and blank settings files to fill in. The sign-in details stay on the client's own computer.

## One person, the whole job
The client dealt with one person for the whole job. The steps, the runner and the package: I designed, built and verified them.

# Results

<!-- Short and Full. Numbers as "- 13 | sources found", and a sentence on
     where they come from. A recorded run, or what people said. -->

- Still in use | by the client today
- 1 | double-click to run it, whenever the pages have changed
- 2 | Confluence sites joined
- 0 | second copies made of a page or file that is already there

It replaced copying pages and files across by hand. The count of pages and files moved is the client's, and stays with them.

# Limits and learnings

<!-- Full only. One paragraph.
     What can it not do yet, and what would you change? -->

Next in line is bringing a brand-new page and its files across in a single pass. What I learned, and would bring to the next client: nobody moves their data only once. I now build every migration so that the second run is as safe as the first, because that is the run people need.
