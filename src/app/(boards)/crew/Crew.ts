// One crowd of small agents. From afar they are a portrait; close up they have
// eyes, legs and cat ears. Ported from archives/sketch-2026-12-17/v3/crew.js.

export const INK = '#26302d';
export const LIVE = '#1f6256';
export const FAINT = '#9fb0a8';
const COLOURS = [INK, LIVE, FAINT];
export const TAU = Math.PI * 2;
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// The portrait is drawn from this photo: 469 by 532, cut out on a clear ground.
const PHOTO_W = 469;
const PHOTO_H = 532;
const FEET = 516;     // the photo's y where the figure stands
const WORKERS = 90;   // the first agents can be given jobs; the rest only hold the portrait
const REACH = 66;     // px around the pointer in which agents step aside

let photo: HTMLImageElement | null = null;
/** The portrait photo, loaded once for every canvas that draws from it. */
export function getPhoto() {
  if (!photo) { photo = new Image(); photo.src = '/photo.jpg'; }
  return photo;
}

export type Point = [number, number];
/** Where the portrait stands on a canvas: scale, and the top left corner. */
export interface Place { s: number; x: number; y: number }

export interface Agent {
  id: number;
  x: number; y: number; vx: number; vy: number;
  r: number;             // radius now
  c: number;             // colour now: 0 ink, 1 live, 2 faint
  k: number;             // how eagerly it goes home
  z: number;             // a random number of its own, 0 to 1
  hx: number; hy: number; r0: number; // its place and size in the portrait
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

  constructor(private readonly canvas: HTMLCanvasElement, private readonly place: (w: number, h: number) => Place) {
    this.g = canvas.getContext('2d')!;
    const host = canvas.parentElement!;
    const img = getPhoto();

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
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    host.addEventListener('pointerup', up);
    const resize = new ResizeObserver(build);
    resize.observe(canvas);
    if (img.complete) build(); else img.addEventListener('load', build);

    this.cleanup = () => {
      this.on = false;
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      host.removeEventListener('pointerup', up);
      img.removeEventListener('load', build);
      resize.disconnect();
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

  // Reads the photo and gives every agent a place and a size: big in the dark
  // parts, small in the light ones.
  private build() {
    const img = getPhoto();
    const W = this.w = this.canvas.clientWidth;
    const H = this.h = this.canvas.clientHeight;
    if (!W || !H || !img.naturalWidth) return;
    const dpr = this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = W * dpr;
    this.canvas.height = H * dpr;
    this.font = `600 13px ${getComputedStyle(this.canvas).fontFamily}`;

    const P = this.P = this.place(W, H);
    const w = Math.round(PHOTO_W * P.s);
    const h = Math.round(PHOTO_H * P.s);
    if (w < 2 || h < 2) return;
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

    const homes: [number, number, number][] = [];
    for (let j = 0, row = 0; j < h; j += gap, row++) {
      for (let i = (row % 2) * gap / 2; i < w; i += gap) {
        const k = ((j | 0) * w + (i | 0)) * 4;
        if (raw[k + 3] < 120) continue; // outside the cut-out
        const l = light(sharp, k);
        const edge = l - light(soft, k);
        const tone = clamp((l < 0.3 ? 0.62 - l * 0.9 : 0.92 - l) - edge * 1.5, 0, 1);
        const r = (0.42 + 1.95 * tone) * gap / 4.6;
        if (r > 0.5) homes.push([P.x + i, P.y + j, r]);
      }
    }
    // Shuffled, so the workers come from all over the portrait
    for (let i = homes.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [homes[i], homes[j]] = [homes[j], homes[i]];
    }
    const old = this.agents;
    this.agents = homes.map(([hx, hy, r0], i) => Object.assign(
      // New agents walk in from below the canvas
      old[i] ?? { id: i, x: Math.random() * W, y: H + 20 + Math.random() * 80, vx: 0, vy: 0, r: 0, c: 0, k: 0.035 + Math.random() * 0.045, z: Math.random() },
      { hx, hy, r0 },
    ));
    this.workers = this.agents.slice(0, WORKERS);
    if (!this.on) this.step(performance.now() / 1000); // a stopped canvas still shows the portrait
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
          if (curious && !job) T.r = 2 + 4.2 * Math.min(1, f * 2.2);
          else if (!job) T.r *= 0.7;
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
    for (const d of bodied) this.body(d, now);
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

    const look = d.look || this.ptr;
    const a = look ? Math.atan2(look[1] - d.y, look[0] - d.x) : Math.atan2(d.vy, d.vx || 0.01);
    const shut = d.nap || (now * 0.7 + d.z * 9) % 4 < 0.12; // a blink now and then
    for (const side of [-1, 1]) {
      const x = d.x + side * r * 0.36 + Math.cos(a) * r * 0.12;
      const y = d.y - r * 0.14 + Math.sin(a) * r * 0.12;
      g.beginPath();
      if (shut) {
        g.strokeStyle = '#fff';
        g.lineWidth = Math.max(0.7, r * 0.14);
        g.moveTo(x - r * 0.2, y);
        g.lineTo(x + r * 0.2, y);
        g.stroke();
      } else {
        g.fillStyle = '#fff';
        g.arc(x, y, r * 0.31, 0, TAU);
        g.fill();
        g.beginPath();
        g.fillStyle = '#111';
        g.arc(x + Math.cos(a) * r * 0.12, y + Math.sin(a) * r * 0.12, r * 0.16, 0, TAU);
        g.fill();
      }
    }
  }

  // With no act running, a few are never quite in their place.
  private idle(i: number, now: number, T: Target) {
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
export function tag(g: CanvasRenderingContext2D, crew: Crew, x: number, y: number, n: number) {
  g.fillStyle = LIVE;
  g.beginPath();
  g.arc(x, y, 11, 0, TAU);
  g.fill();
  g.fillStyle = '#fff';
  g.font = crew.font;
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
  g.strokeStyle = '#fff';
  g.lineWidth = Math.max(1.4, w * 0.035);
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(-w * 0.46, -h * 0.44);
  g.lineTo(0, h * 0.1);
  g.lineTo(w * 0.46, -h * 0.44);
  g.stroke();
  g.restore();
}
