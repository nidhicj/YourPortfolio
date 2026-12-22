# How to add a piece to the Corner board

One file in this folder is one block on the board and one page of its own.
No code needs to change. Files whose names start with `_` (like this one) are skipped.

## 1. Make the file

Name it in small letters, digits and dashes, ending in `.md`:

    monsoon-sketch.md

The name is the address: `/corner/monsoon-sketch`.

## 2. Write the header

    ---
    kind: artwork
    size: wide
    order: 3
    title: Monsoon sketch
    image: monsoon-sketch.jpg
    alt: A pencil sketch of a street in the rain
    ---

| Line    | Needed | What it is |
|---------|--------|------------|
| `kind`  | yes    | `artwork`, `photo` or `writing` |
| `size`  | no     | `wide` (7 x 3), `tall` (5 x 5), `big` (5 x 3), `mid` (4 x 2, the default), `small` (3 x 2). The board has 12 columns; a row is full when its widths add up to 12. |
| `order` | no     | A number. Lower comes first. Pieces without one come last, by file name. |
| `title` | no     | Shown on the block and on the page. |
| `image` | no     | A file in `public/corner/`. Artwork and photographs. |
| `alt`   | no     | What the picture shows, for anyone who cannot see it. |
| `note`  | no     | Writing only: a short line about the piece, shown under it. |

## 3. Write the text under the header

- For an **artwork** or a **photo**, the text is the caption or the story behind it.
- For **writing**, the text is the piece itself. The block shows its first lines.

The formatting rules:

- A blank line starts a new paragraph.
- A line that starts with `## ` is a small heading.
- A line of the form `![what it shows](file.jpg)` is a picture from `public/corner/`.

Nothing else is special: stars, underscores and links are shown as typed.

## 4. Leave things out freely

Whatever is missing shows as a hatched "Empty slot" on the board and on the page,
so an unfinished piece can never be mistaken for a finished one.

## Removing a piece

Delete its file. The block and the page go with it.
