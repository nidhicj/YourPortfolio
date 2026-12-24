// Every colour of the two themes, in one place. Change a hex code here and it
// changes everywhere: the pages get these as CSS variables (PALETTE_CSS, written
// into the page by layout.tsx), and the canvases, which cannot read CSS, take
// them from tones(). Which theme is in use is theme.ts's business.
//
// Not here, because they are the same in both themes: the colours inside a
// product window (work/windows.module.css, work/drawings.tsx) and each project's
// own ground (content/work/<project>/project.md).

export const PALETTE = {
  light: {
    ink: '#1d2523',        // text
    soft: '#59645f',       // everything that is not the point of the sentence
    wall1: '#f8f9f8',      // the four boards, each one small step darker
    wall2: '#f1f4f2',
    wall3: '#eaeeeb',
    wall4: '#e2e8e4',
    paper: '#ffffff',      // cards, and a project page
    line: '#d5dcd8',       // borders and rules
    live: '#1f6256',       // the one green: what is live or selected
    liveTint: '#d9e8e2',
    liveTint2: '#c5dcd3',  // the tint, pressed or pointed at
    rule: '#a9c3b8',       // a line to write on
    faint: '#bcc6c1',      // an underline, a bar: there, and no more
    hatch1: '#f6f8f7',     // the two stripes of an empty slot
    hatch2: '#eff3f1',
    shadow: '#1d2523',     // the colour of every shadow, before it is thinned
    // The crew and what they carry, drawn on canvas (crew/Crew.ts, crew/acts.ts)
    crew: {
      ink: '#26302d',      // an agent
      faint: '#9fb0a8',    // an agent standing back
      eye: '#ffffff',
      pupil: '#111111',
      on: '#ffffff',       // drawn on anything filled with live or soft
      hair: '#143f38',     // the small figure of Nidhi
      face: '#f3ebe4',
      trail: '#b9cfc6',    // a dotted path
      rule: '#b4c2bb',     // a drawn line
    },
  },
  dark: {
    ink: '#e4ebe7',
    soft: '#9aa8a2',
    wall1: '#121716',      // here each board is one step lighter, and a card lighter than any wall
    wall2: '#161c1a',
    wall3: '#1a211f',
    wall4: '#1e2624',
    paper: '#232c29',
    line: '#333f3a',
    live: '#6fc3a8',
    liveTint: '#1f3a33',
    liveTint2: '#29493f',
    rule: '#40594f',
    faint: '#47544e',
    hatch1: '#1c2321',
    hatch2: '#212927',
    shadow: '#000000',
    crew: {
      ink: '#d3dcd7',
      faint: '#4f5d57',
      eye: '#141a18',
      pupil: '#e4ebe7',
      on: '#10201b',
      hair: '#2f8572',
      face: '#f3ebe4',
      trail: '#34493f',
      rule: '#404d48',
    },
  },
} as const;

export type ThemeName = keyof typeof PALETTE;

/** '#1d2523' as '29, 37, 35' (or with another separator), for a colour that is to be thinned. */
export function channels(hex: string, between = ', ') {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(between);
}

/** What a canvas draws with: the crew's own colours, and the two it shares with the page. */
export function tones(name: ThemeName) {
  const p = PALETTE[name];
  return { ...p.crew, live: p.live, soft: p.soft };
}

// The name each colour goes by in the stylesheets
const VARS = {
  ink: '--ink', soft: '--soft', wall1: '--wall-1', wall2: '--wall-2', wall3: '--wall-3', wall4: '--wall-4',
  paper: '--paper', line: '--line', live: '--live', liveTint: '--live-tint', liveTint2: '--live-tint-2',
  rule: '--rule', faint: '--faint', hatch1: '--hatch-1', hatch2: '--hatch-2',
} as const;

function vars(name: ThemeName) {
  const p = PALETTE[name];
  const list = (Object.keys(VARS) as (keyof typeof VARS)[]).map(k => `${VARS[k]}:${p[k]}`);
  list.push(`--shadow:${channels(p.shadow, ' ')}`); // used as rgb(var(--shadow) / 0.2)
  return list.join(';');
}

/** Both themes as CSS. A picture of a product keeps the light colours in both, as a
    screenshot would: its frame is marked data-light. */
export const PALETTE_CSS = `:root,[data-light]{${vars('light')}}html[data-theme='dark']{${vars('dark')}}html[data-theme='dark'] [data-light]{${vars('light')}}`;
