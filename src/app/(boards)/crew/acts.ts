// Each project does its own job on the portrait while its name is pointed at.

import type { ProjectId } from '../boards/projects';
import { clamp, envelope, LIVE, tag, type Act, type Agent, type Crew, type Point } from './Crew';

// Is this agent's place inside an ellipse of the photo?
function inEllipse(d: Agent, crew: Crew, ix: number, iy: number, rx: number, ry: number) {
  const [x, y] = crew.at(ix, iy);
  const s = crew.P!.s;
  return ((d.hx - x) / (rx * s)) ** 2 + ((d.hy - y) / (ry * s)) ** 2 < 1;
}

// Lumen cites its sources: the hand on the chin and the eyes light up, numbered.
const lumen: Act = {
  dot(d, _t, T, crew) {
    if (inEllipse(d, crew, 196, 276, 78, 44) || inEllipse(d, crew, 246, 143, 50, 17)) { T.c = 1; T.r = Math.max(1.5, d.r0 * 1.2); }
    else T.r *= 0.62;
  },
  over(g, t, crew) {
    if (t > 0.5) tag(g, crew, ...crew.at(120, 246), 1);
    if (t > 0.9) tag(g, crew, ...crew.at(316, 128), 2);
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
    g.strokeStyle = '#b9cfc6';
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

// The research agent checks every claim: a line of agents sweeps down the
// portrait, and whatever has no source drops to the floor.
const sweep = (t: number, crew: Crew) => crew.P!.y + 30 * crew.P!.s + Math.min(1, t / 2.6) * 490 * crew.P!.s;
const research: Act = {
  dot(d, t, T, crew) {
    const y = sweep(t, crew);
    if (d.hy >= y) return;
    const P = crew.P!;
    if (d.z > 0.86) {
      T.y = crew.floor + 4 - (d.z - 0.86) * 110 * Math.max(0, 1 - Math.abs(d.hx - P.x - 235 * P.s) / (260 * P.s));
      T.c = 2;
      T.r = Math.max(1.6, d.r0);
      T.k = 0.02 + d.z * 0.02;
    } else if (y - d.hy < 34 && t < 2.7) T.c = 1;
  },
  worker(i, t, T, crew) {
    if (i > 17 || t > 2.9) return false;
    T.x = crew.P!.x + (50 + i * 22) * crew.P!.s;
    T.y = sweep(t, crew);
    T.r = 5; T.c = 1; T.k = 0.12; T.free = true;
    return true;
  },
};

// The check-in agent: six teams carry letters out to the right and replies in from the left.
function team(e: number, t: number, crew: Crew) {
  const u = (t * 0.13 + e / 6) % 1;
  const mid = crew.P!.x + 235 * crew.P!.s;
  const out = u < 0.5;
  const v = out ? u * 2 : (u - 0.5) * 2;
  return { x: out ? mid + v * (crew.w - mid + 60) : -60 + v * (mid + 60), out, v };
}
const checkin: Act = {
  worker(i, t, T, crew) {
    if (i > 29) return false;
    const p = team((i / 5) | 0, t, crew);
    T.x = p.x + (i % 5 - 2) * 8;
    T.y = crew.floor - 7 - Math.abs(Math.sin(t * 9 + i)) * 2;
    T.r = 4.4;
    T.c = p.out ? 0 : 1;
    T.k = Math.abs(p.v - 0.5) > 0.46 ? 0.6 : 0.2; // quick at the ends, where a team jumps sides
    T.free = true;
    return true;
  },
  over(g, t, crew) {
    for (let e = 0; e < 6; e++) {
      const p = team(e, t, crew);
      if (p.v > 0.97 && !p.out) continue;
      envelope(g, p.x, crew.floor - 27 + Math.sin(t * 9 + e) * 1.5, 42, p.out ? '#59645f' : LIVE, Math.sin(t * 6 + e) * 0.05);
    }
  },
};

// The projection mapper: the portrait bends around the corner of a wall.
const corner = (t: number, crew: Crew) => crew.P!.x + (235 + Math.sin(t * 0.8) * 95) * crew.P!.s;
const mapper: Act = {
  dot(d, t, T, crew) {
    const P = crew.P!;
    const ease = Math.min(1, t * 2);
    const c = corner(t, crew);
    const x = d.hx - c;
    const slope = x < 0 ? 0.3 : 0.46;
    T.x = c + x * (1 - 0.16 * ease);
    T.y = d.hy + Math.abs(x) * slope * ease * ((d.hy - P.y - 230 * P.s) / (300 * P.s)) * 0.9;
    T.k = 0.16;
  },
  under(g, t, crew) {
    const s = crew.P!.s;
    const c = corner(t, crew);
    const foot = crew.P!.y + 500 * s;
    const top = crew.P!.y + 10 * s;
    g.strokeStyle = '#b4c2bb';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(c, top); g.lineTo(c, foot);
    g.moveTo(c - 260 * s, foot + 78 * s); g.lineTo(c, foot); g.lineTo(c + 260 * s, foot + 112 * s);
    g.moveTo(c - 260 * s, top - 58 * s); g.lineTo(c, top); g.lineTo(c + 260 * s, top - 88 * s);
    g.stroke();
  },
};

export const ACTS: Record<ProjectId, Act> = { lumen, autodoc, research, checkin, mapper };
/** What AutoDoc wrote about your pointer, ready once the act has begun. */
export const autodocSteps = () => autodoc.steps;
