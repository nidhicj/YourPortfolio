// Every colour of the two themes, in one place. Change a hex code here and it
// changes everywhere: the pages get these as CSS variables (PALETTE_CSS, written
// into the page by layout.tsx), and the canvases, which cannot read CSS, take
// them from tones(). Which theme is in use is theme.ts's business.
//
// Nothing else may name a colour: a stylesheet uses the variables, a canvas uses
// tones(). So a new palette is a change to this file and to no other.
//
// A product window on the Work wall is a picture of a product, so it looks the
// same in both themes: it is drawn in the light colours (and a dark product in
// the dark ones), whichever theme the page is in. See PALETTE_CSS.
//
// A project picks the ground behind its picture by name, from MATS below
// (`ground: mat2` in content/work/<project>/project.md).

export const PALETTE = {
  light: {
    ink: '#1e0912',        // Crow
    soft: '#5d6a70',       // Bay Wharf, darkened to read as text
    wall1: '#fbf7ea',
    wall2: '#f8f1dd',
    wall3: '#f5ecd1',      // Winter White
    wall4: '#f0e5c5',
    paper: '#fffdf6',
    line: '#e1caa6',       // Hearth
    live: '#37435f',       // Diplomatic
    liveTint: '#dde1ea',
    liveTint2: '#c9cfdd',
    rule: '#a3abbd',
    faint: '#cbb48d',
    hatch1: '#f8f1dd',
    hatch2: '#f1e7cb',
    warn: '#f1e8d0',       // a chip that says wait, and the text on it
    warnInk: '#6b5a22',
    neutral: '#f4f4f3',    // behind a picture that brings its own colours (Corner): a grey with no colour of the palette's in it
    neutral2: '#ebebea',   // its second stripe, where the picture is still to come
    shadow: '#1e0912',
    crew: {
      ink: '#2b2034',      // Bleached Cedar
      faint: '#a9b2b6',
      eye: '#ffffff',
      pupil: '#1e0912',
      on: '#fffdf6',
      hair: '#232b40',
      face: '#f3ebe4',
      trail: '#bcc3d1',
      rule: '#c2b79d',
    },
  },
    dark: {
    ink: '#f5ecd1',        // Winter White
    soft: '#9aa6ab',       // Bay Wharf, lightened
    wall1: '#1b0a12',      // Crow, then a step lighter each board
    wall2: '#1f0e18',
    wall3: '#23131f',
    wall4: '#271826',
    paper: '#2b2034',      // Bleached Cedar
    line: '#3d3147',
    live: '#e1caa6',       // Hearth
    liveTint: '#3b2e30',
    liveTint2: '#4a3b3a',
    rule: '#5c4d4a',
    faint: '#4a3e52',
    hatch1: '#24141f',
    hatch2: '#291a27',
    warn: '#3a2f1c',
    warnInk: '#e1caa6',
    neutral: '#1c1c1d',
    neutral2: '#242425',
    shadow: '#000000',
    crew: {
      ink: '#e6dcc4',
      faint: '#55485c',
      eye: '#1e0912',
      pupil: '#f5ecd1',
      on: '#1e0912',
      hair: '#74838a',     // Bay Wharf
      face: '#f3ebe4',
      trail: '#4b3f45',
      rule: '#4a3e52',
    },
  },
} as const;

export type ThemeName = keyof typeof PALETTE;

/** A colour part of the way from one to another: mix('#ffffff', '#000000', 0.2) is a light grey. */
export function mix(from: string, to: string, part: number) {
  const at = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  return '#' + [1, 3, 5].map(i => Math.round(at(from, i) + (at(to, i) - at(from, i)) * part).toString(16).padStart(2, '0')).join('');
}

// The grounds a project can ask for behind its picture. Each is the light paper with a
// little of one of the palette's own colours in it, so a new palette makes new mats. A
// hex code may be written here in place of a mix. Like the product windows that sit on
// them, they are the same in both themes.
const L = PALETTE.light;
export const MATS = {
  mat1: mix(L.paper, L.line, 0.5),
  mat2: mix(L.paper, L.live, 0.16),
  mat3: mix(L.paper, L.soft, 0.22),
  mat4: mix(L.paper, L.crew.ink, 0.14),
  mat5: mix(L.paper, L.warnInk, 0.18),
  mat6: mix(L.paper, L.faint, 0.45),
  dark: PALETTE.dark.wall2,       // for a product that is dark itself
} as const;
export type MatName = keyof typeof MATS;
export const MAT_NAMES = Object.keys(MATS) as MatName[];
/** What a project's `ground: mat2` becomes in a stylesheet. */
export const matVar = (name: MatName) => `var(--${name === 'dark' ? 'mat-dark' : name.replace('mat', 'mat-')})`;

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
  rule: '--rule', faint: '--faint', hatch1: '--hatch-1', hatch2: '--hatch-2', warn: '--warn', warnInk: '--warn-ink', neutral: '--neutral', neutral2: '--neutral-2',
} as const;

function vars(name: ThemeName) {
  const p = PALETTE[name];
  const list = (Object.keys(VARS) as (keyof typeof VARS)[]).map(k => `${VARS[k]}:${p[k]}`);
  list.push(`--shadow:${channels(p.shadow, ' ')}`); // used as rgb(var(--shadow) / 0.2)
  return list.join(';');
}

/** Both themes as CSS. Three marks pick a set of colours whatever the theme is:
    - data-light: a picture of a product keeps the light colours, as a screenshot would
    - data-dark, inside one: a product that is dark itself is drawn in the dark colours
    --mat is behind a product window whose project names no ground of its own; --mat-1
    and the rest are the ones a project can name (MATS). */
export const PALETTE_CSS = `:root{--mat:${PALETTE.light.wall3};${MAT_NAMES.map(n => `${matVar(n).slice(4, -1)}:${MATS[n]}`).join(';')}}:root,[data-light]{${vars('light')}}html[data-theme='dark']{${vars('dark')}}html[data-theme='dark'] [data-light]{${vars('light')}}[data-dark]{${vars('dark')}}`;
