// The projects on the Work wall, each with a page of its own.
//
// The projects themselves are not here. Each one is a folder in content/work/
// with a project.md in it, and content/work/_how-to.md says how to write one.
// work/load.ts reads the folders when the site is built, and
// boards/projectList.tsx hands the list to the boards. This file holds only
// what the boards and the pages share.

// The parts of a project that are code, by the names a project.md calls them.
// The parts themselves are in work/registry.tsx.
export const EXHIBITS = ['cited', 'recording', 'run', 'day', 'warp'] as const;
export const DRAWINGS = ['claims', 'ticks'] as const;
export const WINDOWS = ['summary', 'answer', 'guide', 'digest', 'checkin'] as const;
export const WIDGETS = ['models'] as const;
export type Exhibit = (typeof EXHIBITS)[number];
export type Drawing = (typeof DRAWINGS)[number];
export type WindowName = (typeof WINDOWS)[number];
export type Widget = (typeof WIDGETS)[number];

/** The sections of every project's page, in the order the page shows them.
    Short shows the ones marked `short`; Full shows them all. */
export const SECTIONS = [
  { key: 'overview', title: 'Overview', short: true, slot: 'what it is, in two or three sentences' },
  { key: 'problem', title: 'The problem', short: true, slot: 'why this needed to exist' },
  { key: 'who', title: 'Who it is for', short: false, slot: 'who it helps, and what they can do now' },
  { key: 'goals', title: 'Goals', short: true, slot: 'what success meant, in two to four lines' },
  { key: 'decisions', title: 'Decisions', short: true, slot: 'how it was tackled, one decision at a time' },
  { key: 'built', title: 'What was built', short: true, slot: 'what was made, and its main parts' },
  { key: 'results', title: 'Results', short: true, slot: 'numbers, a recorded run, or what people said' },
  { key: 'limits', title: 'Limits and learnings', short: false, slot: 'what it cannot do, and what you would change' },
] as const;
export type SectionKey = (typeof SECTIONS)[number]['key'];

/** A picture or a clip. `src` is an address the browser can load. */
export interface Media { src: string; video: boolean; poster?: string; svg?: string }
/** A place for a picture or a clip: an empty slot until it has one. */
export interface Fill { what: string; media?: Media; wide?: boolean }

/** One thing in a section, in the order the file has them. */
export type Block =
  | { kind: 'text'; text: string }                              // a paragraph
  | { kind: 'list'; items: string[] }                           // short lines
  | { kind: 'nums'; nums: [value: string, label: string][] }
  | { kind: 'fill'; fill: Fill }
  | { kind: 'widget'; widget: Widget }
  | { kind: 'point'; text: string };                            // the one sentence to remember
/** A section is one or more parts. A part under a `## ` line has a title. */
export interface Part { title?: string; blocks: Block[] }

export interface Project {
  id: string;                  // the folder's name, and the address: /work/<id>
  name: string;
  does: string;                // one line, without a full stop
  stack?: string;
  role?: string;
  year?: string;
  ground: string;              // the colour behind its tile and its small picture: one of the palette's mats, as a CSS value
  dark?: boolean;              // its ground is the dark one: the product is dark itself
  link?: { label: string; href: string };
  tile?: Media;                // what plays or shows on the wall
  drawing?: Drawing;           // or a drawing made in code
  window?: WindowName;         // the product window its wall tile shows, made in code
  wall?: string;               // the mat behind that window on the wall, when the ground is the dark one
  exhibit?: Exhibit;           // a working piece made in code (the page does not show these at present)
  says?: string;               // what the crew says on the Intro board
  group?: string;              // the collection it is part of: the id of another project
  lead?: Fill;                 // in a collection: the wide picture shown under its name, in place of a tile
  sections: Record<SectionKey, Part[]>; // a section with no parts is not written yet
}

export const GROUND = 'var(--mat)'; // from palette.ts
// A collection is a project that others name in their `group:` line. The wall
// has one tile for it, and its page shows the projects it holds, one at a time.
// Those have no page of their own.
/** The projects with a tile of their own on the wall. */
export const onWall = (all: Project[]) => all.filter(p => !p.group);
/** The projects a collection holds. Empty for a project that is not one. */
export const heldBy = (all: Project[], id: string) => all.filter(p => p.group === id);
export const projectHref = (id: string) => `/work/${id}`;
/** Where a project is read: its own page, or its place on the page of its collection. */
export const pageOf = (p: Project) => (p.group ? `${projectHref(p.group)}#${p.id}` : projectHref(p.id));
/** A file in a project's folder is served from here (work/[id]/media/[file]/route.ts). */
export const mediaHref = (id: string, file: string) => `/work/${id}/media/${file}`;
