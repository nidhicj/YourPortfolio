import { useEffect, useRef, useState } from 'react';
import { getPhoto, TAU, type Point } from '../../crew/Crew';
import { PALETTE } from '../../palette';
import s from './exhibits.module.css';

// The projector's room is dark, so this piece is drawn in the dark theme's colours whatever the page's theme
const DARK = PALETTE.dark;

// Projection Mapper: a real warp, in small. Nine points, and the picture bends
// smoothly between them. The dashed outline is the wall it has to fit.
const TEX_W = 480;
const TEX_H = 320;
const COLS = 10; // the picture is cut into this many pieces, each drawn as two triangles
const ROWS = 7;
const WALL: Point[] = [[-0.5, -0.42], [0.02, -0.5], [0.5, -0.36], [-0.46, 0.02], [0.04, 0.06], [0.48, 0.03], [-0.5, 0.4], [0.02, 0.52], [0.47, 0.42]];

// Quadratic weights: the curve passes through all three points of a row
const weights = (t: number) => [(1 - t) * (1 - 2 * t), 4 * t * (1 - t), t * (2 * t - 1)];
function at(p: Point[], u: number, v: number): Point {
  const a = weights(u);
  const b = weights(v);
  let x = 0, y = 0;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const w = a[i] * b[j];
    x += p[j * 3 + i][0] * w;
    y += p[j * 3 + i][1] * w;
  }
  return [x, y];
}

export function Warp() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fit = useRef(() => {});
  const [left, setLeft] = useState(9); // points not yet on the wall

  useEffect(() => {
    const c = canvas.current!;
    const g = c.getContext('2d')!;
    let W = 0, H = 0, running = true, grabbed = -1, shown = -1;
    let wall: Point[] = [];
    let pts: Point[] | null = null;

    // The picture being projected: a checked ground with the portrait on it
    const texture = document.createElement('canvas');
    texture.width = TEX_W;
    texture.height = TEX_H;
    const paint = () => {
      const q = texture.getContext('2d')!;
      q.fillStyle = DARK.soft;
      q.fillRect(0, 0, TEX_W, TEX_H);
      q.fillStyle = DARK.live;
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) q.fillRect(i * 80, j * 80, 80, 80);
      if (photo.naturalWidth) q.drawImage(photo, 110, 25, 260, 295);
    };
    const photo = getPhoto();
    paint();
    photo.addEventListener('load', paint);

    const size = () => {
      W = c.clientWidth;
      H = c.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = W * dpr;
      c.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const h = H * 0.66, w = Math.min(W * 0.7, h * 1.5), x = W / 2, y = H * 0.46;
      wall = WALL.map(([a, b]) => [x + a * w, y + b * h]);
      // Starts as a plain rectangle, smaller than the wall
      if (!pts) { pts = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) pts.push([x + (i - 1) * w * 0.36, y + (j - 1) * h * 0.34]); }
    };

    // Draws one triangle of the picture onto three points of the canvas
    const triangle = (a: Point, b: Point, d: Point, ua: Point, ub: Point, ud: Point) => {
      const D = (ub[0] - ua[0]) * (ud[1] - ua[1]) - (ud[0] - ua[0]) * (ub[1] - ua[1]);
      const m = (k: 0 | 1) => [
        ((b[k] - a[k]) * (ud[1] - ua[1]) - (d[k] - a[k]) * (ub[1] - ua[1])) / D,
        ((d[k] - a[k]) * (ub[0] - ua[0]) - (b[k] - a[k]) * (ud[0] - ua[0])) / D,
      ];
      const x = m(0), y = m(1);
      // Grown a little from its centre, so no seams show between neighbours
      const mx = (a[0] + b[0] + d[0]) / 3, my = (a[1] + b[1] + d[1]) / 3;
      const grow = (p: Point): Point => { const l = Math.hypot(p[0] - mx, p[1] - my) || 1; return [p[0] + (p[0] - mx) / l * 0.7, p[1] + (p[1] - my) / l * 0.7]; };
      g.save();
      g.beginPath();
      [a, b, d].map(grow).forEach(p => g.lineTo(...p));
      g.closePath();
      g.clip();
      g.transform(x[0], y[0], x[1], y[1], a[0] - x[0] * ua[0] - x[1] * ua[1], a[1] - y[0] * ua[0] - y[1] * ua[1]);
      g.drawImage(texture, 0, 0);
      g.restore();
    };

    const frame = () => {
      if (!running || !pts) return;
      g.clearRect(0, 0, W, H);
      const Q: Point[] = [];
      for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) Q.push(at(pts, i / COLS, j / ROWS));
      for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
        const k = j * (COLS + 1) + i;
        const u: Point = [i / COLS * TEX_W, j / ROWS * TEX_H];
        const v: Point = [(i + 1) / COLS * TEX_W, (j + 1) / ROWS * TEX_H];
        triangle(Q[k], Q[k + 1], Q[k + COLS + 1], u, [v[0], u[1]], [u[0], v[1]]);
        triangle(Q[k + 1], Q[k + COLS + 2], Q[k + COLS + 1], [v[0], u[1]], v, [u[0], v[1]]);
      }
      // The wall's outline
      g.strokeStyle = DARK.ink;
      g.setLineDash([6, 6]);
      g.lineWidth = 1.5;
      g.beginPath();
      const sides: ((t: number) => Point)[] = [t => [t, 0], t => [1, t], t => [1 - t, 1], t => [0, 1 - t]];
      for (const side of sides) for (let i = 0; i <= 16; i++) g.lineTo(...at(wall, ...side(i / 16)));
      g.closePath();
      g.stroke();
      g.setLineDash([]);

      let off = 0;
      pts.forEach((p, i) => {
        const ok = Math.hypot(p[0] - wall[i][0], p[1] - wall[i][1]) < 3;
        if (!ok) off++;
        g.beginPath();
        g.arc(p[0], p[1], 8, 0, TAU);
        g.fillStyle = ok ? DARK.live : DARK.ink;
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = ok ? DARK.ink : DARK.wall1;
        g.stroke();
      });
      if (off !== shown) { shown = off; setLeft(off); }
      requestAnimationFrame(frame);
    };

    const where = (e: PointerEvent): Point => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const down = (e: PointerEvent) => {
      const p = where(e);
      let best = 34;
      pts!.forEach((k, i) => { const l = Math.hypot(k[0] - p[0], k[1] - p[1]); if (l < best) { best = l; grabbed = i; } });
      if (grabbed >= 0) c.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (grabbed < 0) return;
      const p = where(e);
      const home = wall[grabbed];
      pts![grabbed] = Math.hypot(p[0] - home[0], p[1] - home[1]) < 18 ? [...home] : p; // snaps when close
    };
    const up = () => { grabbed = -1; };
    c.addEventListener('pointerdown', down);
    c.addEventListener('pointermove', move);
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    fit.current = () => { pts = wall.map(p => [...p] as Point); };

    const resize = new ResizeObserver(() => {
      // Keep the points where they are on the wall when the canvas changes size
      const before = wall, held = pts;
      size();
      if (held && before.length) pts = held.map((p, i) => [p[0] - before[i][0] + wall[i][0], p[1] - before[i][1] + wall[i][1]]);
    });
    size();
    resize.observe(c);
    requestAnimationFrame(frame);

    return () => {
      running = false;
      resize.disconnect();
      photo.removeEventListener('load', paint);
      c.removeEventListener('pointerdown', down);
      c.removeEventListener('pointermove', move);
      c.removeEventListener('pointerup', up);
      c.removeEventListener('pointercancel', up);
    };
  }, []);

  return (
    <div className={s.warp}>
      <canvas ref={canvas} aria-label="A picture projected on a wall. Its nine points can be dragged to fit the dashed outline." role="img" />
      <p>
        <span role="status">{left ? `Drag the points onto the wall. ${9 - left} of 9 fit.` : 'It fits. That is the whole job.'}</span>
        {/* Dragging needs a pointer, so the keyboard gets a button */}
        {left > 0 && <button type="button" onClick={() => fit.current()}>Fit it for me</button>}
      </p>
    </div>
  );
}
