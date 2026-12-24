---
name: Projection Mapper
does: Fits video onto uneven walls
stack: Python, OpenGL, Qt
role: Design and build, alone
year: 2025–2026
order: 5
ground: dark
tile: /prototype/projection-mapper.mp4
poster: /prototype/projection-mapper.webp
wall: mat4
exhibit: warp
says: Corners pinned, switch masked, every video on one clock. The wall is ready.
---

# Overview

<!-- Short and Full. Two or three sentences.
     What is it, in one breath? -->

Point a projector at a real wall and the picture never fits: the wall leans, it bulges, and there is a light switch in the middle of it. Projection Mapper lets you pull a picture or a video into place by hand, from a laptop, until it sits on that wall as if it were painted there. I designed, built and verified it myself, from the first sketch to a full-screen show.

# The problem

<!-- Short and Full. One paragraph.
     Why did this need to exist? What was the objective, and what was wrong
     or missing before it? -->

A projector expects a flat white screen, straight ahead. A room gives you something else: a wall seen from the side, a panel that curves, a picture frame, a window, a switch that lights up like a beacon when video lands on it. The projector's own correction only squares up the four corners. It cannot follow a bend, it cannot keep light off the things in the way, and it cannot hold several videos together as one scene. I wanted all three, on the Linux laptop I already own.
point: The wall is never flat. The picture should not care.

# Who it is for

<!-- Full only. One paragraph.
     Who does it help, and what can they do now that they could not before? -->

Anyone who wants to light a real room and not a screen: a festival night at home, a shop window, a stage set, an installation. They plug in a small projector, open a laptop, and place each picture where it belongs: this video on that panel, that one inside the alcove, nothing on the window. They do it by eye, standing in the room, and the wall answers as they drag. When it looks right, they save it, and next time the whole layout is back in one step.

# Goals

<!-- Short and Full. Two to four short lines, each starting with "- ".
     What did success mean? -->

- A picture sits right on a wall that is not flat, not square and not empty
- Every change shows on the wall as it is made
- Several videos play as one scene, in step
- A layout that took an evening to set up comes back in seconds

# Decisions

<!-- Short and Full. A full description, one "## " title per decision.
     How did you tackle it? What did you choose, and what did you give up for it? -->

## The graphics card does the drawing
My first version bent every frame of every video on the laptop's main processor. It worked for one picture and slowed down with each one I added. So I moved all the drawing to the graphics card, the part of a computer made for exactly this.

It meant rebuilding the heart of the app, and it was worth it. Drag a point and the wall follows your hand. Three full-HD videos play at a steady 60 frames a second on a laptop with no separate graphics card. Each video frame is handed over once and shown in two places, the laptop and the projector, so what you edit is exactly what the room sees.
slot: a clip of a point being dragged on the laptop while the wall follows
point: You place the picture by eye, so the wall has to keep up with your hand.

## Bends without creases
A wall that bulges needs more than four corners. I let you lay a grid of points over the picture and move any of them. The simple way to join those points is with straight lines, and it leaves a visible fold at every one. I chose the version where the picture bends smoothly between the points and still passes exactly through each one, so a point stays where you drop it.

A grid nobody has touched gives the same result as the plain four corners. Adding points never changes a picture that already fits.
point: Smooth where the wall is smooth, and exact where you put your finger.

## A mask belongs to the wall
A light switch does not move when you adjust the picture. So a mask is tied to the wall, not to the picture: draw around the switch once, then stretch and bend the video as much as you like, and the dark patch stays on the switch.
point: Draw around it once, and it stays covered.

## One clock for every video
Picture an arrow that flies across three panels of a wall. Each panel is its own video, and if one of them runs a moment late the arrow breaks in two. So no video keeps its own time. There is one clock for the whole show, and every video asks it which frame to show right now. A video that falls behind jumps to the right frame and does not stay late.

I gave up a play button on each panel for this. One key starts them all, one key pauses them all, and one key sends them back to the start, where they wait until every video is ready and then leave together.
point: One clock, many panels, one scene.

## A saved layout comes back exactly
Every point is stored in the projector's own pixels, not in the size of the window on the laptop. Resize the window, move to another screen, and the layout on the wall is the same. One file holds everything: each point, each mask, the order of the layers. It remembers where the videos are relative to itself, so the whole folder can move to another machine.

Saving writes a fresh copy first and swaps it in only when it is complete, so a power cut in the middle of a save cannot cost you the layout you had.
point: An evening of careful dragging is never done twice.

## At home on Linux
The tools most people reach for in this job are built for Mac and Windows. I work on Linux, so I built this for Linux from the first line: it runs on the graphics drivers a Linux laptop already has, finds the projector on its own, and keeps the controls on the laptop while the projector gets a clean picture. Unplug the projector and it closes the show window calmly. Plug it back in and it tells you.
point: An ordinary Linux laptop and a small projector are enough.

# What was built

<!-- Short and Full. A full description, one "## " title per main part.
     What did you actually make and do? -->

## Bend it by hand
Drag the points until the picture sits right on the wall. Start with the four corners, then nudge with the arrow keys, one pixel at a time, for the last little bit. A built-in grid fills the whole wall first, so you can aim and focus the projector before placing anything.
slot: the laptop screen with a picture's corners being dragged into place

## Smooth bends
The mesh goes up to 16 by 16 points, and the curve stays smooth between them. Raise the number of points where the wall is uneven, and the shape you have already made is kept. Move a corner and the bends travel with it. One button flattens it again.
slot: a grid bending over a curved surface

## Cut around things
Mask out switches, frames and windows. Click around the object and press Enter. Give the edge a soft fade so it melts into the wall, or turn the mask inside out to show the picture only within the shape. A picture can carry as many masks as the wall needs.
slot: a soft-edged mask keeping light off a switch

## Pictures, videos and layers
Each surface takes a picture, a video or a plain colour. Surfaces stack, so one can sit in front of another, and each has its own brightness and can be switched off without being deleted. There is no fixed limit on how many you add.

## Play it as one show
Videos wait, paused, while you set up. Space plays or pauses all of them together. Home rewinds them and starts them together. If two clips are not the same length, the app says so before the show, not during it.

## A clean picture for the projector
The projector gets the picture and nothing else: no buttons, no pointer, no window edges. The laptop keeps the editor, with the frame rate always in view.
slot: the laptop editor and the projector output side by side

## One person, the whole thing
The bending, the masks, the video timing, the screens and the saved file: I designed, built and verified all of it, working with AI coding tools and checking what they produced. Every part of the bending, the masking, the saving and the timing is checked automatically, more than 150 checks in all, so a new feature cannot quietly break an old one. The main choices are written down with what else was on the table.

# Results

<!-- Short and Full. Numbers as "- 13 | sources found", and a sentence on
     where they come from. A recorded run, or what people said. -->

- 16 × 16 | points to bend one picture, smooth between them
- 60 | frames a second with three full-HD videos, on a laptop's built-in graphics
- 8 | videos held within one frame of each other, loop after loop
- 1 | file brings a whole layout back, exactly as it was saved

The speeds are from timed runs on an ordinary laptop with a small home projector. When a crew uses it for a show, the numbers here will be theirs.

## On a real wall
slot: your photos from the room

# Limits and learnings

<!-- Full only. One paragraph.
     What can it not do yet, and what would you change? -->

Today it plays a show that runs on one timeline, start to finish, on one projector. Effects and cues come next: a saved look for the whole wall, called up with one key and faded in over a set time, so a show can change scene on command. What I learned: test the riskiest idea on the real machine first. The first thing I built was a small test proving that the laptop screen and the projector could share one picture at full speed. Everything after that stood on a measured answer, not a hope.
