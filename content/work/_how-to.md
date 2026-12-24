# How to add a project to the Work board

One folder in `content/work/` is one project: a tile on the Work wall, a row on
the Intro board and a page of its own. No code needs to change.
Folders and files whose names start with `_` (like this one) are skipped.

## 1. Make the folder

Name it in small letters, digits and dashes:

    content/work/cv-tailor/

The name is the address: `/work/cv-tailor`. Inside it goes one file called
`project.md`, and next to it any pictures and clips that belong to the project:

    content/work/cv-tailor/
      project.md
      tile.mp4
      tile.webp
      before.png

Pictures and clips may be `png`, `jpg`, `jpeg`, `webp`, `gif`, `avif`, `svg`,
`mp4` or `webm`. Their names may not have spaces.

## 2. Write the header

    ---
    name: CV Tailor
    does: Fits a CV to a job without making things up
    stack: Python, Claude, WeasyPrint
    role: Design and build, alone
    year: 2026
    order: 6
    ground: mat2
    link: Open it | https://example.com
    tile: tile.mp4
    poster: tile.webp
    ---

| Line      | Needed | What it is |
|-----------|--------|------------|
| `name`    | yes    | The project's name. |
| `does`    | yes    | One line on what it does, without a full stop. |
| `stack`   | no     | What it is built with. Shown as "Built with". |
| `role`    | no     | What you did on it. Shown as "Role". |
| `year`    | no     | When it was made. Shown as "Year". |
| `order`   | no     | A number. Lower comes first on the wall. Projects without one come last, by folder name. |
| `ground`  | no     | The colour behind the tile and the small picture on the page, by name: `mat1` to `mat6`, or `dark` for a product that is dark itself. The colours are in `src/app/(boards)/palette.ts` (MATS), so they change with the palette. |
| `link`    | no     | `Label | https://address`. |
| `tile`    | no     | A clip or a picture in this folder. The wall tile shows it inside the window frame every tile shares, and it is the small picture under the name on the page. |
| `poster`  | no     | The still shown before a clip plays. A picture in this folder. |
| `drawing` | no     | In place of `tile`: a drawing made in code. `claims` or `ticks`. |
| `window`  | no     | The product window the wall tile shows, made in code: `summary`, `answer`, `guide`, `digest` or `checkin`. When it is given, the wall shows it and not the `tile` or the `drawing`, which stay on the page. |
| `wall`    | no     | The mat behind the window on the wall, `mat1` to `mat6`. Give one when the ground is `dark`, so the wall stays light. |
| `exhibit` | no     | A working piece made in code: `cited`, `recording`, `run`, `day` or `warp`. The page does not show these at present; the line is kept so they are not lost. |
| `says`    | no     | What the crew says on the Intro board when this project is pointed at. |
| `group`   | no     | The folder name of a collection this project is part of. See "Several projects behind one tile". |

A file name that begins with `/` is looked for in `public/` and not in the
project's folder (`tile: /prototype/lumen-cut.mp4`).

## 3. Write the eight sections

Every project's page has the same eight sections, in the same order. That is
the format: a reader always knows where to look, and you always know what to
write. The page has a Short and a Full version. They are one page: Short
leaves two sections out, and nothing else changes.

| Section | The question it answers | How much to write | Short | Full |
|---------|-------------------------|-------------------|-------|------|
| `# Overview` | What is it, in one breath? | Two or three sentences. | yes | yes |
| `# The problem` | Why did this need to exist? What was wrong or missing before it? | One paragraph. | yes | yes |
| `# Who it is for` | Who does it help, and what can they do now that they could not before? | One paragraph. | no | yes |
| `# Goals` | What did success mean? | Two to four short lines. | yes | yes |
| `# Decisions` | How did you tackle it? What did you choose, and what did you give up? | A full description. One `## ` title per decision. | yes | yes |
| `# What was built` | What did you actually make and do? | A full description. One `## ` title per main part. | yes | yes |
| `# Results` | What came of it? | Numbers, and a sentence on where they come from. | yes | yes |
| `# Limits and learnings` | What can it not do yet, and what would you change? | One paragraph. | no | yes |

Two kinds of section, then:

- **Short ones** (Overview, The problem, Who it is for, Goals, Results, Limits
  and learnings): the answer and nothing more. If it needs a second paragraph,
  it probably belongs in Decisions or What was built.
- **Full descriptions** (Decisions, What was built): as long as the story
  needs, split into parts with `## ` titles.

Which sections Short shows is fixed for every project. A `project.md` cannot
change it. The lengths are a rule for the writer: the build does not count words.

Each section starts with a note that repeats its question and its length:

    # The problem

    <!-- Short and Full. One paragraph.
         Why did this need to exist? What was the objective, and what was wrong
         or missing before it? -->

Write the answer under the note. Anything between `<!--` and `-->` is a note
to yourself: it is never shown. Leave the notes in, so the question stays in
front of whoever writes the answer.

The sections may come in any order in the file; the page always shows them in
the order above. A title that is not one of the eight stops the build.

## 4. What a section can hold

Under a `# ` section, or under a `## ` part of it, each line is one of these:

| Line | What it gives |
|------|---------------|
| plain text | A paragraph. A blank line starts a new one. |
| `## A title` | Starts a part of the section, with its own small title. |
| `- a short line` | One line of a list. Use it for Goals. |
| `- 13 | sources found` | A number and its label. Several of these make a row of numbers. |
| `point: one sentence` | The one sentence to remember, shown in darker ink. One per part. |
| `slot: what goes here` | An empty slot, for something you do not have yet. |
| `![what it shows](before.png)` | A picture or a clip from this folder, shown small. |
| `wide: ![what it shows](workflow.svg)` | The same, with more room: for a diagram that has words to read. |
| `widget: models` | A piece you can press, made in code. Only `models` exists. One per part. |

They are shown in the order you write them. For example:

    # Decisions

    ## No quote, no pass
    A claim passes only if its quote really occurs in the source text.
    slot: an example that was thrown out
    point: The check is ordinary code, not another opinion from a model.

    # Results

    - 13 | sources found
    - 5 | kept
    From one recorded run.

Two parts of one section may not share a title. Nothing else is special:
stars, underscores and links are shown as typed.

Pictures stay small on the page, about a third of the column. The words carry
the page; a picture supports them.

A diagram is the exception, because its labels have to be read. Put `wide:` in
front of the picture line and it gets about three quarters of the column, and
shrinks to fit a phone. A wide `svg` from the project's folder is put into the
page itself, so it can use the site's own colours and letters: write its
colours as `var(--ink)`, with `--ink`, `--soft`, `--line`, `--paper`,
`--live` and `--live-tint` to choose from, and never as a hex code: the colours
are the palette's, and change with it. Keep such a diagram to about six
blocks, three across, so it can still be read on a phone.

## 5. Leave things out freely

Whatever is missing shows as a hatched "Empty slot", so an unfinished project
can never be mistaken for a finished one:

- a section with nothing under its note
- a `## ` part with a title and nothing under it
- a project with no `tile` and no `drawing` (the small picture under the name)

A missing `role`, `year` or `stack` shows as "not written yet". A project with
no `tile` and no `drawing` gets a wall tile in its ground colour. A section may
be left out of the file altogether; the page still shows it, as an empty slot.

## Several projects behind one tile

Projects of one kind can share a single tile on the wall. Make a folder for
the collection, with a `project.md` like any other:

    content/work/automations/project.md

Then add one line to the header of each project that belongs in it:

    group: automations

That is all that makes a folder a collection: other projects name it.

- The wall shows one tile for the collection, marked with how many projects it
  holds. The projects in it have no tile and no page of their own.
- The collection's page has the projects' names down its left side. Pressing a
  name shows that project beside it, written like any other, without leaving
  the page. The first one is shown to begin with.
- A project in a collection is always shown in full: there is no Short version.
- A project in a collection has no tile, so its page has no small picture under
  the name. Its first `wide:` picture is shown there instead, wherever in the
  file it is written, and not in its section.
- Its address is the collection's, with its folder name after a `#`:
  `/work/automations#lead-finder`.
- The collection's own `project.md` gives the tile its `name` and `does` line.
  Its sections are not shown anywhere.
- `order` on the collection places its tile on the wall. `order` on its
  projects places their names in its index.
- With no `tile` and no `drawing`, the collection's tile is a stack of cards in
  its projects' ground colours.
- The Intro board still has a row for each project, and none for the collection.
- A collection cannot be part of another collection.

## What still needs code

Words, numbers, pictures and clips never do. These are components, so each
new one has to be written once before a `project.md` can name it:

| For | Header line | Where it is written |
|-----|-------------|---------------------|
| A tile and page picture that is drawn and not filmed | `drawing:` | `src/app/(boards)/work/drawings.tsx` |
| A working piece (not shown on the page at present) | `exhibit:` | `src/app/(boards)/project/exhibits/`, listed in `work/registry.tsx` |
| A part you can press | `widget:` | `src/app/(boards)/project/widgets.tsx`, listed in `work/registry.tsx` |
| What the crew does on the Intro board | none: by folder name | `src/app/(boards)/crew/acts.ts` |

The names a `project.md` may use, and the eight sections, are listed in
`src/app/(boards)/boards/projects.ts`. Changing the sections, or which of them
Short shows, is a change there.
A project without an act leaves the crew standing in their ranks.

## When something is wrong

The build stops and names the file and the line that broke a rule, for example:

    content/work/cv-tailor/project.md: "before.png" is not in content/work/cv-tailor/. See content/work/_how-to.md.

## Removing a project

Delete its folder. The tile, the row and the page go with it.
