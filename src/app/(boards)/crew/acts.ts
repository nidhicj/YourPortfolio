// Each project does its own job in the ranks while its row is pointed at.
// These are for a crew that stands in ranks (the Intro); none needs the portrait.

import { clamp, envelope, PAL, ROW, tag, type Act, type Crew, type Point } from './Crew';

// Lumen answers with its sources: some agents leave the ranks and line up as an
// answer of three lines, and each line ends in the number of the agent it came from.
const LINES: [first: number, count: number][] = [[0, 11], [11, 9], [20, 7]];
const lineAt = (crew: Crew, L: number, n: number): Point => {
  const F = crew.field!;
  return [F.cx + (n * 19 - 118) * F.s, F.top + (L * 25 - 101) * F.s];
};
const lumen: Act = {
  worker(i, t, T, crew) {
    const L = LINES.findIndex(([first, count]) => i >= first && i < first + count);
    if (L < 0 || t < L * 0.45) return false;
    [T.x, T.y] = lineAt(crew, L, i - LINES[L][0]);
    T.r = Math.max(3.2, 4.2 * crew.field!.s); T.c = 0; T.k = 0.08; T.free = true;
    return true;
  },
  dot(d, _t, T) {
    if (d.src) { T.c = 1; T.r = Math.max(4.6, d.r0 * 1.3); }
  },
  over(g, t, crew) {
    LINES.forEach(([, count], L) => {
      if (t <= 1 + L * 0.45) return;
      const [x, y] = lineAt(crew, L, count);
      tag(g, crew, x + 4, y - 2, L + 1, 8);
    });
    for (const d of crew.agents) if (d.src && t > 1 + (d.src - 1) * 0.45) tag(g, crew, d.x + d.r + 9, d.y - d.r - 8, d.src, 8);
  },
};

// AutoDoc writes down what you just did: a few agents retrace your pointer.
export interface AutodocAct extends Act { path: Point[]; steps: string }
const autodoc: AutodocAct = {
  path: [],
  steps: '',
  init(crew) {
    const p = this.path = crew.trail.slice();
    const n = p.length;
    const way = (a: Point, b: Point) => {
      const x = b[0] - a[0];
      const y = b[1] - a[1];
      return Math.abs(x) > Math.abs(y) ? (x > 0 ? 'moved right' : 'moved left') : (y > 0 ? 'moved down' : 'moved up');
    };
    this.steps = n > 7
      ? `1. You ${way(p[0], p[n >> 1])}. 2. You ${way(p[n >> 1], p[n - 1])}. 3. You stopped at AutoDoc.`
      : '1. You went straight to AutoDoc.';
  },
  worker(i, t, T) {
    const p = autodoc.path;
    const n = p.length;
    if (i > 25 || n < 8) return false;
    const u = clamp(t * 0.55 - i * 0.018, 0, 1 - i * 0.026);
    const q = u * (n - 1);
    const a = p[q | 0];
    const b = p[Math.min(n - 1, (q | 0) + 1)];
    const f = q % 1;
    T.x = a[0] + (b[0] - a[0]) * f;
    T.y = a[1] + (b[1] - a[1]) * f;
    T.r = 4.4; T.c = 1; T.k = 0.09; T.free = true;
    return true;
  },
  under(g, t) {
    const p = autodoc.path;
    const n = p.length;
    if (n < 8) return;
    const end = Math.min(n - 1, t * 0.55 * (n - 1));
    g.strokeStyle = PAL.trail;
    g.lineWidth = 2;
    g.setLineDash([2, 6]);
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i <= end; i++) g.lineTo(...p[i]);
    g.stroke();
    g.setLineDash([]);
  },
  over(g, t, crew) {
    const p = autodoc.path;
    const n = p.length;
    if (n < 8) return;
    ([[0, 0], [n >> 1, 0.9], [n - 1, 1.8]] as const).forEach(([i, wait], k) => {
      if (t > wait) tag(g, crew, p[i][0], p[i][1] - 20, k + 1);
    });
  },
};

// The research agent checks every claim: an inspection line walks from the front
// rank to the back, and whoever has no source steps out to the side.
const sweep = (t: number, crew: Crew) => {
  const F = crew.field!;
  return F.front + 16 * F.s - Math.min(1, t / 2.8) * (F.front - F.top + 26 * F.s);
};
const research: Act = {
  dot(d, t, T, crew) {
    const y = sweep(t, crew);
    if (d.hy <= y || !d.rank) return;
    const F = crew.field!;
    if (d.z > 0.84) {
      T.x = F.cx + d.rank.side * (200 * d.rank.k + 8 + (d.z - 0.84) * 90) * F.s;
      T.c = 2;
      T.k = 0.03;
    } else if (d.hy - y < 30 * F.s && t < 2.9) T.c = 1;
  },
  worker(i, t, T, crew) {
    if (i > 15 || t > 3.1) return false;
    const y = sweep(t, crew);
    const k = crew.depth(y) * crew.field!.s;
    T.x = crew.field!.cx + (i - 7.5) * 26 * k;
    T.y = y;
    T.r = 4.8 * k; T.c = 1; T.k = 0.14; T.free = true;
    return true;
  },
};

// The check-in agent: four teams carry letters out up the middle aisle and replies back down it.
function team(e: number, t: number, crew: Crew) {
  const F = crew.field!;
  const u = (t * 0.1 + e / 4) % 1;
  const out = u < 0.5;
  const v = out ? u * 2 : (u - 0.5) * 2;
  const near = F.me[1] - 30 * F.s;
  const far = F.top - 70 * F.s;
  const y = out ? near + v * (far - near) : far + v * (near - far);
  return { y, out, v, k: crew.depth(y) * F.s };
}
const checkin: Act = {
  worker(i, t, T, crew) {
    if (i > 11) return false;
    const p = team((i / 3) | 0, t, crew);
    T.x = crew.field!.cx + ((p.out ? -7 : 7) + (i % 3 - 1) * 5) * p.k;
    T.y = p.y - Math.abs(i % 3 - 1) * 7 * p.k;
    T.r = 4.2 * p.k;
    T.c = p.out ? 0 : 1;
    T.k = p.v < 0.04 ? 0.7 : 0.22; // quick at the ends, where a team turns round
    T.free = true;
    return true;
  },
  over(g, t, crew) {
    for (let e = 0; e < 4; e++) {
      const p = team(e, t, crew);
      if (p.v < 0.04) continue;
      envelope(g, crew.field!.cx + (p.out ? -7 : 7) * p.k, p.y - 17 * p.k + Math.sin(t * 9 + e), 24 * p.k, p.out ? PAL.soft : PAL.live, Math.sin(t * 6 + e) * 0.05);
    }
  },
};

// The projection mapper: the whole formation bends around the corner of a wall.
const corner = (t: number, crew: Crew) => crew.field!.cx + Math.sin(t * 0.8) * 95 * crew.field!.s;
const mapper: Act = {
  dot(d, t, T, crew) {
    const F = crew.field!;
    const ease = Math.min(1, t * 2);
    const c = corner(t, crew);
    const x = d.hx - c;
    const mid = (F.top + F.front) / 2;
    T.x = c + x * (1 - 0.16 * ease);
    T.y = d.hy + Math.abs(x) * (x < 0 ? 0.3 : 0.46) * ease * ((d.hy - mid) / (F.front - mid)) * 0.75;
    T.k = 0.16;
  },
  under(g, t, crew) {
    const F = crew.field!;
    const s = F.s;
    const c = corner(t, crew);
    const foot = F.front + 24 * s;
    const top = F.top - 14 * s;
    g.strokeStyle = PAL.rule;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(c, top); g.lineTo(c, foot);
    g.moveTo(c - 240 * s, foot + 60 * s); g.lineTo(c, foot); g.lineTo(c + 240 * s, foot + 88 * s);
    g.moveTo(c - 240 * s, top - 46 * s); g.lineTo(c, top); g.lineTo(c + 240 * s, top - 70 * s);
    g.stroke();
  },
};

// The health coach's notes: six agents step out beside Nidhi, three on each side,
// each holding up a note it has drafted. She is the coach here: nothing goes
// green until she has read it, one note at a time, the nearest first.
const DRAFTS = 6;
const READ = 1.7; // when the reading begins
const EACH = 0.5; // how long one note takes
const readAt = (i: number) => READ + i * EACH;
function note(g: CanvasRenderingContext2D, x: number, y: number, w: number, read: boolean) {
  const h = w * 1.25;
  g.fillStyle = read ? PAL.live : PAL.soft;
  g.beginPath();
  g.roundRect(x - w / 2, y - h / 2, w, h, w * 0.12);
  g.fill();
  g.strokeStyle = PAL.on;
  g.lineWidth = Math.max(1.2, w * 0.09);
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  if (read) { // a tick
    g.moveTo(x - w * 0.24, y);
    g.lineTo(x - w * 0.04, y + h * 0.17);
    g.lineTo(x + w * 0.27, y - h * 0.19);
  } else { // three lines of writing, the last one short
    for (const k of [-0.22, 0, 0.22]) {
      g.moveTo(x - w * 0.28, y + h * k);
      g.lineTo(x + w * (k > 0.1 ? 0.04 : 0.28), y + h * k);
    }
  }
  g.stroke();
}
const coach: Act = {
  worker(i, t, T, crew) {
    if (i >= DRAFTS) return false;
    const F = crew.field!;
    T.x = F.cx + (i % 2 ? 1 : -1) * (36 + (i >> 1) * 27) * F.s;
    T.y = F.me[1] + 3 * F.s;
    T.r = Math.max(4.4, 6 * F.s); T.c = t > readAt(i) ? 1 : 0; T.k = 0.08; T.free = true;
    return true;
  },
  over(g, t, crew) {
    const s = crew.field!.s;
    for (let i = 0; i < DRAFTS; i++) {
      const d = crew.workers[i];
      if (!d || t < 0.8 + i * 0.12) continue; // a note comes up once its agent is nearly there
      const since = t - readAt(i);
      note(g, d.x, d.y - d.r * 2.9 - clamp(since / 0.4, 0, 1) * 5 * s, Math.max(11, 15 * s), since > 0);
    }
  },
};

// On the Work wall the row visits the tile being pointed at: they walk over,
// stand along its top edge, and the one in the middle turns green once it is there.
// With no tile to visit they walk back to their row. These are for a crew that stands in a row.
const WALK = 5;    // the most a step may pull, which keeps them to a brisk walk
const KEEN = 0.09; // how eagerly they close the last few steps
export interface VisitAct extends Act { to(cell: HTMLElement | null): void }
/** `wall` is what the tiles scroll in: a tile whose top edge it has cut off is not visited. */
export function visit(canvas: HTMLCanvasElement, wall: HTMLElement): VisitAct {
  let cell: HTMLElement | null = null;
  let edge: { x: number; y: number; w: number } | null = null;
  return {
    to(c) { cell = c; },
    // The tile lifts and the wall scrolls, so its edge is measured again each frame
    under() {
      edge = null;
      if (!cell) return;
      const c = cell.getBoundingClientRect();
      if (c.top < wall.getBoundingClientRect().top - 8) return;
      const o = canvas.getBoundingClientRect();
      edge = { x: c.left - o.left, y: c.top - o.top, w: c.width };
    },
    worker(i, _t, T, crew) {
      const d = crew.agents[i];
      const slot = Math.round((d.hx - crew.P!.x) / (ROW.gap * crew.P!.s)); // its place in the row, from the left
      T.free = true; // they keep their places when the pointer comes near
      if (edge) {
        const pad = Math.min(44, edge.w * 0.16);
        T.x = edge.x + pad + slot * (edge.w - pad * 2) / (ROW.n - 1);
        T.y = edge.y - d.r0 * 1.62;
      }
      const far = Math.hypot(T.x - d.x, T.y - d.y);
      T.k = Math.min(KEEN, WALK / Math.max(far, 1));
      if (edge && slot === (ROW.n - 1) / 2 && far < 3) T.c = 1;
      return true;
    },
  };
}

// By the project's folder name in content/work/. A project without an act leaves the crew standing in their ranks.
export const ACTS: Partial<Record<string, Act>> = { 'health-coach': coach, lumen, autodoc, research, checkin, mapper };
/** What AutoDoc wrote about your pointer, ready once the act has begun. */
export const autodocSteps = () => autodoc.steps;
