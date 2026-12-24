// One crowd of small agents with eyes, legs and cat ears. They stand in one of
// three ways: as a portrait drawn from a photo (Contact), in ranks behind a
// small figure of Nidhi (Intro), or as a few in a row (Work). Ported from archives/sketch-2026-12-17/v3/crew.js
// and archives/sketch-2026-12-18-intro/army.html.

import { tones } from '../palette';
import { onTheme, theme } from '../theme';

/** The colours to draw with now, from palette.ts. Kept in step with the theme by every crew that is on the page. */
export const PAL = { ...tones('light') };
let COLOURS = [PAL.ink, PAL.live, PAL.faint];
function retone() {
  Object.assign(PAL, tones(theme()));
  COLOURS = [PAL.ink, PAL.live, PAL.faint];
}
export const TAU = Math.PI * 2;
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// The portrait is drawn from this photo: 469 by 532, cut out on a clear ground.
const PHOTO_W = 469;
const PHOTO_H = 532;
const FEET = 516;     // the photo's y where the figure stands
const WORKERS = 90;   // the first agents can be given jobs; the rest only hold the portrait
const REACH = 66;     // px around the pointer in which agents step aside

// The ranks, in their own units before scaling: 12 rows of 8 on each side of a
// middle aisle, with a cross aisle after every fourth row. The back row is 0.6
// of the size of the front one: far enough to look far, near enough to stay a cat.
const ROWS = 12;
const BLOCK = 4;
const FAR = 0.6;
const COLS = 8;
/** The room the ranks take, figure included, at scale 1. */
export const RANKS = { w: 400, h: 362 };
/** The row: how many stand in it, the px from one to the next, and the radius of each, at scale 1. */
export const ROW = { n: 7, gap: 21, r: 7 };
/** How the crew stands. */
export type Form = 'portrait' | 'ranks' | 'row';
/** A place in the ranks. `k` is how near the row is: 0.6 at the back, 1 at the front. */
export interface Rank { k: number; side: -1 | 1; row: number; col: number }
/** Where the ranks stand on the canvas, once built. */
export interface Field { s: number; cx: number; top: number; front: number; me: Point }
type Home = { hx: number; hy: number; r0: number; rank?: Rank; src?: number };

let photo: HTMLImageElement | null = null;
/** The portrait photo, loaded once for every canvas that draws from it. */
export function getPhoto() {
  if (!photo) { photo = new Image(); photo.src = '/photo.jpg'; }
  return photo;
}

export type Point = [number, number];
/** Where the portrait or the ranks stand on a canvas: scale, and the top left corner. For the row, the feet of its first agent. */
export interface Place { s: number; x: number; y: number }

export interface Agent {
  id: number;
  x: number; y: number; vx: number; vy: number;
  r: number;             // radius now
  c: number;             // colour now: 0 ink, 1 live, 2 faint
  k: number;             // how eagerly it goes home
  z: number;             // a random number of its own, 0 to 1
  hx: number; hy: number; r0: number; // its place and size in the portrait or the ranks
  rank?: Rank;           // in the ranks only
  src?: number;          // in the ranks, the three that Lumen cites: 1, 2 or 3
  nap?: boolean;
  look?: Point | null;   // something to keep its eyes on
}

/** Where an agent wants to be this frame. An act changes it; the crew moves the agent there. */
export interface Target { x: number; y: number; r: number; c: number; k: number; free: boolean; nap: boolean }

/** A job for the crew. Every part is optional. `t` is seconds since the act began. */
export interface Act {
  init?(crew: Crew): void;
  /** For the first 90 agents. Return true if this one has a job. */
  worker?(i: number, t: number, T: Target, crew: Crew): boolean;
  /** For every agent without a job. */
  dot?(d: Agent, t: number, T: Target, crew: Crew): void;
  under?(g: CanvasRenderingContext2D, t: number, crew: Crew): void;
  over?(g: CanvasRenderingContext2D, t: number, crew: Crew): void;
}

export class Crew {
  readonly g: CanvasRenderingContext2D;
  agents: Agent[] = [];
  workers: Agent[] = [];
  P: Place | null = null;
  /** Set when the crew stands in ranks. */
  field: Field | null = null;
  w = 0;
  h = 0;
  floor = 0;
  font = 'sans-serif';
  /** Where the pointer has been lately, for the act that retraces it. */
  trail: Point[] = [];
  private act: Act | null = null;
  private t0 = 0;
  private ptr: Point | null = null;
  private on = false;
  private dpr = 1;
  private readonly still = window.matchMedia('(prefers-reduced-motion: reduce)');
  private readonly cleanup: () => void;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly place: (w: number, h: number) => Place,
    private readonly form: Form = 'portrait',
  ) {
    this.g = canvas.getContext('2d')!;
    const host = canvas.parentElement!;
    const img = form === 'portrait' ? getPhoto() : null; // only the portrait needs the photo

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const p: Point = [e.clientX - r.left, e.clientY - r.top];
      this.ptr = p;
      const last = this.trail.at(-1);
      if (!last || Math.hypot(last[0] - p[0], last[1] - p[1]) > 14) {
        this.trail.push(p);
        if (this.trail.length > 80) this.trail.shift();
      }
    };
    const leave = () => { this.ptr = null; };
    const up = (e: PointerEvent) => { if (e.pointerType === 'touch') this.ptr = null; }; // a finger does not hover
    const build = () => this.build();
    // On a dark wall the portrait is built the other way round, so a change of theme builds it again
    retone();
    const untheme = onTheme(() => { retone(); build(); });
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    host.addEventListener('pointerup', up);
    const resize = new ResizeObserver(build);
    resize.observe(canvas);
    if (!img || img.complete) build(); else img.addEventListener('load', build);

    this.cleanup = () => {
      this.on = false;
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      host.removeEventListener('pointerup', up);
      img?.removeEventListener('load', build);
      resize.disconnect();
      untheme();
    };
  }

  start() {
    if (this.on) return;
    this.on = true;
    const frame = (ms: number) => {
      if (!this.on) return;
      this.step(ms / 1000);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  stop() { this.on = false; }
  destroy() { this.cleanup(); }

  set(act: Act | null) {
    this.act = act;
    this.t0 = performance.now() / 1000;
    act?.init?.(this);
  }

  /** A point of the photo, in canvas pixels. */
  at(ix: number, iy: number): Point {
    const P = this.P!;
    return [P.x + ix * P.s, P.y + iy * P.s];
  }

  /** How near a height of the ranks is: 0.6 at the back row, 1 at the front. */
  depth(y: number) {
    const F = this.field!;
    return FAR + (1 - FAR) * clamp((y - F.top) / (F.front - F.top), -0.4, 1.2);
  }

  // Gives every agent a place and a size.
  private build() {
    const W = this.w = this.canvas.clientWidth;
    const H = this.h = this.canvas.clientHeight;
    if (!W || !H) return;
    if (this.form === 'portrait' && !getPhoto().naturalWidth) return;
    const dpr = this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = W * dpr;
    this.canvas.height = H * dpr;
    this.font = `600 13px ${getComputedStyle(this.canvas).fontFamily}`;

    const P = this.P = this.place(W, H);
    const homes = this.form === 'ranks' ? this.ranks(P) : this.form === 'row' ? this.row(P) : this.portrait(P);
    if (!homes) return;
    // Shuffled, so the workers come from all over the portrait
    for (let i = homes.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [homes[i], homes[j]] = [homes[j], homes[i]];
    }
    homes.sort((a, b) => (a.src ? 1 : 0) - (b.src ? 1 : 0)); // the cited ones are never given other jobs
    const old = this.agents;
    this.agents = homes.map((home, i) => Object.assign(
      // New agents walk in from below the canvas
      old[i] ?? { id: i, x: Math.random() * W, y: H + 20 + Math.random() * 80, vx: 0, vy: 0, r: 0, c: 0, k: 0.035 + Math.random() * 0.045, z: Math.random() },
      { rank: undefined, src: undefined }, home,
    ));
    this.workers = this.agents.slice(0, WORKERS);
    if (!this.on) this.step(performance.now() / 1000); // a stopped canvas still shows the portrait
  }

  // The portrait: reads the photo, big agents in the dark parts, small in the light ones.
  private portrait(P: Place): Home[] | null {
    const img = getPhoto();
    this.field = null;
    const w = Math.round(PHOTO_W * P.s);
    const h = Math.round(PHOTO_H * P.s);
    if (w < 2 || h < 2) return null;
    this.floor = P.y + FEET * P.s;

    const pixels = (blur: number) => {
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const g = off.getContext('2d')!;
      if (blur) { g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, h); g.filter = `blur(${blur}px)`; }
      g.drawImage(img, 0, 0, w, h);
      return g.getImageData(0, 0, w, h).data;
    };
    const raw = pixels(0);
    const sharp = pixels(1);
    const soft = pixels(16 * P.s); // the difference between the two keeps edges crisp
    const light = (p: Uint8ClampedArray, k: number) => (0.3 * p[k] + 0.59 * p[k + 1] + 0.11 * p[k + 2]) / 255;
    const gap = P.s < 0.8 ? 3.7 : 4.6;
    const dark = theme() === 'dark';

    const homes: Home[] = [];
    for (let j = 0, row = 0; j < h; j += gap, row++) {
      for (let i = (row % 2) * gap / 2; i < w; i += gap) {
        const k = ((j | 0) * w + (i | 0)) * 4;
        if (raw[k + 3] < 120) continue; // outside the cut-out
        const l = light(sharp, k);
        const edge = l - light(soft, k);
        // Light agents on a dark wall: the big ones go in the light parts instead
        const d = dark ? 1 - l : l;
        const tone = clamp((d < 0.3 ? 0.62 - d * 0.9 : 0.92 - d) - (dark ? -edge : edge) * 1.5, 0, 1);
        const r = ((dark ? 0.56 : 0.42) + 1.95 * tone) * gap / 4.6; // on a dark wall the smallest are kept, or the dark clothes would leave no outline
        if (r > 0.5) homes.push({ hx: P.x + i, hy: P.y + j, r0: r });
      }
    }
    return homes;
  }

  // The ranks: far rows are small and close together, near rows big.
  private ranks(P: Place): Home[] {
    const s = P.s;
    const cx = P.x + RANKS.w / 2 * s;
    const homes: Home[] = [];
    let y = P.y;
    let top = y;
    for (let row = 0; row < ROWS; row++) {
      const k = FAR + (1 - FAR) * row / (ROWS - 1);
      if (row && row % BLOCK === 0) y += 16 * k * s;
      y += 27 * k * s;
      if (!row) top = y;
      for (const side of [-1, 1] as const) {
        for (let col = 0; col < COLS; col++) {
          const home: Home = { hx: cx + side * (20 + (col + 0.5) * 22) * k * s, hy: y, r0: Math.max(5.2 * k * Math.max(s, 0.72), 3.2), rank: { k, side, row, col } }; // on a small board the ranks close up, but every row stays cats: at 3 and under an agent is drawn as a dot
          // Three who are cited, always the same ones
          if (side < 0 && row === 9 && col === 4) home.src = 1;
          if (side > 0 && row === 5 && col === 2) home.src = 2;
          if (side < 0 && row === 1 && col === 6) home.src = 3;
          homes.push(home);
        }
      }
    }
    this.field = { s, cx, top, front: y, me: [cx, y + 44 * s] };
    this.floor = y;
    return homes;
  }

  // The row: a few full-size agents side by side, standing on the line the place gives.
  private row(P: Place): Home[] {
    this.field = null;
    this.floor = P.y;
    return Array.from({ length: ROW.n }, (_, i) => ({ hx: P.x + i * ROW.gap * P.s, hy: P.y - ROW.r * 1.62, r0: ROW.r }));
  }

  private step(now: number) {
    const g = this.g;
    const t = now - this.t0;
    const A = this.act;
    const m = this.ptr;
    const calm = this.still.matches;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.clearRect(0, 0, this.w, this.h);
    if (!this.P) return;
    A?.under?.(g, t, this);

    const T: Target = { x: 0, y: 0, r: 0, c: 0, k: 0, free: false, nap: false };
    const bodied: Agent[] = [];
    const dots: Agent[][] = [[], [], []];
    for (const d of this.agents) {
      T.x = d.hx; T.y = d.hy; T.r = d.r0; T.c = 0; T.k = d.k; T.free = false; T.nap = false;
      let job = false;
      if (d.id < WORKERS) job = A?.worker ? A.worker(d.id, t, T, this) : !A && this.idle(d.id, now, T);
      if (!job) A?.dot?.(d, t, T, this);

      let ax = (T.x - d.x) * T.k;
      let ay = (T.y - d.y) * T.k;
      if (m && !calm && !T.free) {
        const a = d.x - m[0];
        const b = d.y - m[1];
        const q = a * a + b * b;
        if (q < REACH * REACH) {
          const n = Math.sqrt(q) + 0.5;
          const f = 1 - n / REACH;
          const curious = d.id % 8 === 0; // one in eight grows a body to look at you
          const push = curious ? 3.4 : 4.6;
          ax += a / n * f * push;
          ay += b / n * f * push;
          if (job) { /* keeps the size its job gave it */ }
          else if (this.field) T.r = Math.max(T.r, (3.4 + 2.6 * f) * Math.min(1, this.field.s)); // in the ranks they all look up
          else if (curious) T.r = 2 + 4.2 * Math.min(1, f * 2.2);
          else T.r *= 0.7;
        }
      }
      if (calm) { d.x = T.x; d.y = T.y; d.r = T.r; }
      else {
        d.vx = (d.vx + ax) * 0.76;
        d.vy = (d.vy + ay) * 0.76;
        d.x += d.vx;
        d.y += d.vy;
        d.r += (T.r - d.r) * 0.14;
      }
      d.c = T.c;
      d.nap = T.nap;
      if (d.r > 3) bodied.push(d);
      else if (d.r > 0.15) dots[d.c].push(d);
    }

    COLOURS.forEach((colour, i) => {
      g.fillStyle = colour;
      g.beginPath();
      for (const d of dots[i]) { g.moveTo(d.x + d.r, d.y); g.arc(d.x, d.y, d.r, 0, TAU); }
      g.fill();
    });
    if (this.field) bodied.sort((a, b) => a.y - b.y); // near rows stand in front of far ones
    for (const d of bodied) this.body(d, now);
    if (this.field) this.me(now);
    A?.over?.(g, t, this);
  }

  // An agent big enough to see: legs, ears, a head and two eyes.
  private body(d: Agent, now: number) {
    const g = this.g;
    const r = d.r;
    const speed = Math.hypot(d.vx, d.vy);
    const stride = speed > 0.25 ? Math.sin(now * 22 + d.id) * r * 0.55 : 0;
    g.strokeStyle = g.fillStyle = COLOURS[d.c];
    g.lineWidth = Math.max(1, r * 0.24);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(d.x - r * 0.38, d.y + r * 0.7);
    g.lineTo(d.x - r * 0.38 + stride, d.y + r * 1.55);
    g.moveTo(d.x + r * 0.38, d.y + r * 0.7);
    g.lineTo(d.x + r * 0.38 - stride, d.y + r * 1.55);
    g.stroke();

    g.beginPath();
    for (const side of [-1, 1]) { // cat ears
      g.moveTo(d.x + side * r * 0.24, d.y - r * 0.9);
      g.lineTo(d.x + side * r * 0.9, d.y - r * 1.5);
      g.lineTo(d.x + side * r * 0.98, d.y - r * 0.2);
      g.closePath();
    }
    g.arc(d.x, d.y, r, 0, TAU);
    g.fill();

    const look = d.look || this.ptr || this.field?.me; // in the ranks, eyes front
    const a = look ? Math.atan2(look[1] - d.y, look[0] - d.x) : Math.atan2(d.vy, d.vx || 0.01);
    const shut = d.nap || (now * 0.7 + d.z * 9) % 4 < 0.12; // a blink now and then
    for (const side of [-1, 1]) {
      const x = d.x + side * r * 0.36 + Math.cos(a) * r * 0.12;
      const y = d.y - r * 0.14 + Math.sin(a) * r * 0.12;
      g.beginPath();
      if (shut) {
        g.strokeStyle = PAL.eye;
        g.lineWidth = Math.max(0.7, r * 0.14);
        g.moveTo(x - r * 0.2, y);
        g.lineTo(x + r * 0.2, y);
        g.stroke();
      } else {
        g.fillStyle = PAL.eye;
        g.arc(x, y, r * 0.31, 0, TAU);
        g.fill();
        g.beginPath();
        g.fillStyle = PAL.pupil;
        g.arc(x + Math.cos(a) * r * 0.12, y + Math.sin(a) * r * 0.12, r * 0.16, 0, TAU);
        g.fill();
      }
    }
  }

  // Nidhi, at the head of the ranks: no cat ears, long hair, the one green figure.
  private me(now: number) {
    const g = this.g;
    const F = this.field!;
    const u = Math.max(0.8, F.s);
    const [x, y] = F.me;
    const bob = this.still.matches ? 0 : Math.sin(now * 1.6) * 0.6;
    g.fillStyle = PAL.live;
    g.beginPath(); // dress
    g.moveTo(x - 2.6 * u, y - 6 * u);
    g.lineTo(x + 2.6 * u, y - 6 * u);
    g.lineTo(x + 6.5 * u, y + 11 * u);
    g.lineTo(x - 6.5 * u, y + 11 * u);
    g.closePath();
    g.fill();
    g.fillStyle = PAL.hair;
    g.beginPath(); // hair
    g.roundRect(x - 5.6 * u, y - 16.5 * u + bob, 11.2 * u, 15 * u, [5.6 * u, 5.6 * u, 2.5 * u, 2.5 * u]);
    g.fill();
    g.fillStyle = PAL.face;
    g.beginPath(); // face
    g.arc(x, y - 10.4 * u + bob, 3.5 * u, 0, TAU);
    g.fill();
    g.strokeStyle = PAL.live;
    g.lineWidth = 1.6 * u;
    g.lineCap = 'round';
    g.beginPath(); // legs
    g.moveTo(x - 2.4 * u, y + 11 * u); g.lineTo(x - 2.4 * u, y + 15 * u);
    g.moveTo(x + 2.4 * u, y + 11 * u); g.lineTo(x + 2.4 * u, y + 15 * u);
    g.stroke();
  }

  // With no act running, a few of the portrait are never quite in their place. In the ranks and the row they all keep still.
  private idle(i: number, now: number, T: Target) {
    if (this.form !== 'portrait') return false;
    const P = this.P!;
    const f = this.floor;
    T.k = 0.04;
    const stand = (x: number, y: number, r = 5.4) => { T.x = x; T.y = y - r * 1.6; T.r = r; return true; };
    if (i === 0) { // paces beside the portrait
      const q = (now * 0.05) % 2;
      const u = q < 1 ? q : 2 - q;
      return stand(P.x + P.s * 440 + u * P.s * 230 * 0.55, f);
    }
    if (i === 1) { T.nap = true; return stand(P.x - P.s * 6, f, 5.8); }
    if (i === 2) return stand(...this.at(240, 45), 5);   // two sit on the head
    if (i === 3) return stand(...this.at(254, 44), 4.6);
    if (i === 4) { // runs past now and then
      const u = (now % 11) / 11;
      return u < 0.45 ? stand(P.x - P.s * 150 + u / 0.45 * P.s * 210, f - Math.abs(Math.sin(now * 9)) * 5) : false;
    }
    return false;
  }
}

/** A numbered marker, like a citation. */
export function tag(g: CanvasRenderingContext2D, crew: Crew, x: number, y: number, n: number, r = 11) {
  g.fillStyle = PAL.live;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.fillStyle = PAL.on;
  g.font = r === 11 ? crew.font : crew.font.replace('13px', `${Math.round(r + 2)}px`);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(String(n), x, y + 0.5);
}

export function envelope(g: CanvasRenderingContext2D, x: number, y: number, w: number, colour: string, turn = 0) {
  const h = w * 0.66;
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.fillStyle = colour;
  g.beginPath();
  g.roundRect(-w / 2, -h / 2, w, h, w * 0.06);
  g.fill();
  g.strokeStyle = PAL.on;
  g.lineWidth = Math.max(1.4, w * 0.035);
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(-w * 0.46, -h * 0.44);
  g.lineTo(0, h * 0.1);
  g.lineTo(w * 0.46, -h * 0.44);
  g.stroke();
  g.restore();
}
