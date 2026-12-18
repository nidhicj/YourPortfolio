// The five projects. Each has its own address, its own points and its own
// chapters. The words come from the approved sketch (archives/sketch-2026-12-17/v3);
// a `slot` is a place where the content is still to be written, and the page
// shows it as an empty slot.

export type ProjectId = 'lumen' | 'autodoc' | 'research' | 'checkin' | 'mapper';

/** A chapter of the full version. Projects mix these as they need. */
export type Block =
  | { kind: 'text'; title: string; text: string; slot: string; aside?: string }
  | { kind: 'duo'; title: string; text: string; slots: [string, string] }
  | { kind: 'shot'; title: string; slot: string }
  | { kind: 'nums'; title: string; nums: [value: string, label: string][] }
  | { kind: 'models'; title: string; text: string };

export interface Project {
  id: ProjectId;
  name: string;
  does: string;                // one line, without a full stop
  stack: string;
  ground: string;              // the colour its working piece sits on
  ink?: string;                // text on that colour, when the ground is dark
  link?: { label: string; href: string };
  points: [title: string, text: string][];
  chapters: Block[];
}

export const PROJECTS: Project[] = [
  {
    id: 'lumen', name: 'Lumen', does: 'Answers questions about your documents',
    stack: 'Python, FastAPI, React, OpenRouter', ground: '#17201d', ink: '#e6eeea',
    link: { label: 'Open Lumen', href: 'https://lumen-frontend-topaz.vercel.app/' },
    points: [
      ['Every line has a number', 'Press one and the passage it came from slides to the front.'],
      ['It survives a model failing', 'If one model is down, another takes over.'],
    ],
    chapters: [
      { kind: 'text', title: 'The problem', text: 'An answer you cannot check is not much use.', slot: 'why you needed it yourself', aside: 'A short aside can sit out here, next to the paragraph it belongs to.' },
      { kind: 'models', title: 'When a model goes down', text: 'Switch one off and see who answers next.' },
      { kind: 'duo', title: 'A decision', text: 'Answers always carry sources.', slots: ['what you chose', 'what you gave up for it'] },
      { kind: 'shot', title: 'In use', slot: 'a full-width recording' },
    ],
  },
  {
    id: 'autodoc', name: 'AutoDoc', does: 'Writes the guide while you do the task',
    stack: 'NestJS, Gemini, Docker', ground: '#dfe6ee',
    points: [
      ['Show it once', 'A Chrome extension records the clicks and screenshots.'],
      ['It hides what it should', 'Personal details are blurred.'],
      ['Out comes a guide', 'As a PDF or a web page.'],
    ],
    chapters: [
      { kind: 'duo', title: 'What it hides', text: 'Personal details are found and blurred in every screenshot.', slots: ['a screenshot before', 'the same one after'] },
      { kind: 'shot', title: 'The finished guide', slot: 'the PDF, page by page' },
      { kind: 'text', title: 'How it knows a step', text: 'It records clicks, page changes and screenshots.', slot: 'the hard part, in your words' },
    ],
  },
  {
    id: 'research', name: 'Research Agent', does: 'Reads up on a topic and checks its claims',
    stack: 'Python, LangGraph, FastAPI, PostgreSQL', ground: '#e3ebe6',
    points: [
      ['Two models, on purpose', 'The one that checks is never the one that wrote.'],
      ['No quote, no pass', 'Code looks for the quote in the source. If it is missing, the claim fails.'],
    ],
    chapters: [
      { kind: 'nums', title: 'One recorded run', nums: [['13', 'sources found'], ['5', 'kept'], ['22', 'AI requests'], ['under 8 min', 'on free models']] },
      { kind: 'text', title: 'The rule', text: 'A claim passes only if its quote really occurs in the source text.', slot: 'an example that was thrown out', aside: 'The check is ordinary code, not another opinion from a model.' },
      { kind: 'text', title: 'What it cannot do', text: 'Three claims in this run went unchecked, because no free model was available.', slot: 'what you would change' },
      { kind: 'shot', title: 'How the workers split up', slot: 'a diagram: one worker per angle' },
    ],
  },
  {
    id: 'checkin', name: 'Check-in Agent', does: 'Sends emails on time and reads the replies',
    stack: 'Python, Gmail API, GitHub Actions, SQLite', ground: '#f1e8d0',
    points: [
      ['No server', 'It wakes every 15 minutes, does its job and goes back to sleep.'],
      ['Never twice', 'A late run cannot send the same email again.'],
      ['It ran for real', 'Five days in August 2026, with one user: me.'],
    ],
    chapters: [
      { kind: 'text', title: 'The reply that came three days late', text: 'It is now filed under the day it answers.', slot: 'the story, in your words', aside: 'Found with a real reply, not a test.' },
      { kind: 'nums', title: 'In numbers', nums: [['96', 'chances to run each day'], ['46', 'automated tests'], ['5 days', 'on its schedule']] },
      { kind: 'shot', title: 'A week of it', slot: 'five days of emails and replies' },
    ],
  },
  {
    id: 'mapper', name: 'Projection Mapper', does: 'Fits video onto uneven walls',
    stack: 'Python, OpenGL, Qt', ground: '#1c1b21', ink: '#efedf2',
    points: [
      ['Bend it by hand', 'Drag the points until the picture sits right on the wall.'],
      ['Cut around things', 'Mask out switches, frames and windows.'],
    ],
    chapters: [
      { kind: 'shot', title: 'On a real wall', slot: 'your photos from the room' },
      { kind: 'text', title: 'Smooth bends', text: 'The mesh goes up to 16 by 16 points, and the curve stays smooth between them.', slot: 'how you got there' },
    ],
  },
];

export const project = (id: ProjectId) => PROJECTS.find(p => p.id === id)!;
export const projectHref = (id: ProjectId) => `/prototype/work/${id}`;
