---
name: Lead Finder
does: Turns a search on Google Maps into a list of businesses with contact details
stack: Python, Streamlit, Google Maps Places API, httpx, pandas
role: Design and build, for a client
group: automations
year: 2025
order: 9
ground: mat1
says: Tell us what and where. We bring back the names, the numbers and the right address to write to.
---

# Overview

<!-- Short and Full. Two or three sentences.
     What is it, in one breath? -->

A sales team types what kind of business they want and where, and gets back a table of names, addresses, phone numbers, websites and email addresses, ready to download. I built it as a simple screen for a client. It replaced searching Google Maps, opening each company's website, hunting for an email address and pasting it all into a spreadsheet, one business at a time. The client still uses it today.

# The problem

<!-- Short and Full. One paragraph.
     Why did this need to exist? What was the objective, and what was wrong
     or missing before it? -->

Finding who to write to is the slowest part of outreach. Google Maps knows which businesses exist and where, but it does not give an email address. That sits somewhere on each company's own website, on a contact page or an about page, and somebody has to go and look. A hundred businesses is a hundred small searches, and it is easy to copy the wrong address or the same company twice.
point: The list was the bottleneck, not the writing.

# Who it is for

<!-- Full only. One paragraph.
     Who does it help, and what can they do now that they could not before? -->

A sales team that sells to local businesses of a particular kind. Someone with no technical background opens the screen, types the kind of business, a town and how far around it to look, and presses one button. When it finishes they are looking at a list they can sort, read and download as a spreadsheet file.

# Goals

<!-- Short and Full. Two to four short lines, each starting with "- ".
     What did success mean? -->

- A usable lead list from three things typed into a screen
- Every business appears once
- The email address offered is the one most likely to be read
- One unreachable website never spoils the rest of the search

# Decisions

<!-- Short and Full. A full description, one "## " title per decision.
     How did you tackle it? What did you choose, and what did you give up for it? -->

## A screen, not a script
The sales team runs it themselves, with no command line. The search itself is a small Python program, and I could have handed it over as one. Instead it has a screen with three boxes and a button, a table of results, and a download that is named after the search so files do not get mixed up.
slot: the screen with a made-up search and made-up businesses
point: If the people it is for cannot run it, it is not finished.

## Every business once
Each business is on the list once. A wide search comes back from Google Maps in several pages, and the same business can turn up more than once. The tool collects every page, then keeps each business a single time before it looks anything up.
point: Nobody on the list is written to twice because they were listed twice.

## The right address, not every address
The team gets the address most likely to be read. A website can show many email addresses, and most are not the one to write to. The tool looks where a person would look: the contact, about and support pages, and links on the home page that lead to them. It reads addresses even when they are written out as "name at company". Then it ranks what it found. An address at the company's own domain, found on a contact page, comes first. Addresses that say "no reply" go to the bottom. Only the best few are kept.
slot: a drawing: several addresses found on a made-up site, and the one that is kept
point: Fewer addresses, and better ones.

## One bad website never stops the search
The team always gets a list, even when some websites are slow or down. Each one is given a few seconds. If a business cannot be read, it is passed over and the search goes on.
point: A list with one gap is better than no list.

# What was built

<!-- Short and Full. A full description, one "## " title per main part.
     What did you actually make and do? -->

## The search
Every matching business within the chosen distance is found, with its name, address, phone number, website and status. The tool turns the place typed in into a point on the map and asks Google Maps for them.

## The email finder
Each business with a website comes back with its best email addresses. The tool opens the pages most likely to hold contact details, all at once so the wait stays short, and picks them out.
wide: ![A search as six steps: a kind of business, a place and a distance are typed in, the place is found on the map, matching businesses and their details are collected, their websites are searched for an email address, and one table comes back](workflow.svg)

## The screen
One page in a browser: the three boxes, a button, a message while it works, the finished table, and a button to download it as a spreadsheet file.

## One person, the whole tool
The client dealt with one person for the whole tool. The search, the email finder and the screen: I designed, built and verified them.

# Results

<!-- Short and Full. Numbers as "- 13 | sources found", and a sentence on
     where they come from. A recorded run, or what people said. -->

- Still in use | by the client today
- 3 | things to type: what kind of business, where, and how far around
- 2 | sources joined: Google Maps and each business's own website
- 3 | email addresses kept per business at most, best first

It runs whenever the team wants a new list, and replaced building one by hand. The number of leads found is the client's, and stays with them.

# Limits and learnings

<!-- Full only. One paragraph.
     What can it not do yet, and what would you change? -->

Next in line is remembering past searches, so that a repeat shows only the businesses that are new since last time. What I learned, and would bring to the next client: a lead list is judged by its email addresses. Choosing the right address took more thought than finding more of them, and it is the part worth the care.
