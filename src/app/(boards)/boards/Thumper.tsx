'use client';

import { useEffect, useRef, useState } from 'react';
import { channels, PALETTE } from '../palette';
import { onTheme, theme } from '../theme';
import { useCovered } from './useCovered';
import s from './corner.module.css';

// A thumper at the top right of the board: a capped cylinder that pumps on its
// neck, over a body sunk in the sand. The wall behind the blocks is that sand,
// drawn as grains on a canvas. At rest the grains lie in ripples; each blow
// sends a swell through them that pushes them outwards and lets them settle.
// The canvas lies under the blocks, so the sand moves and the blocks do not.

const BEAT = 2400;    // ms from one blow to the next
const SPEED = 230;    // px the swell travels in a second
const REACH = 1250;   // px at which the swell has died away
const WIDTH = 78;     // px, how broad the swell is
const WAVE = 44;      // px from one crest in it to the next
const PUSH = 9;       // px a grain is moved at the strongest point
const GAP = 9;        // px between grains
const GRAIN = { light: channels(PALETTE.light.soft), dark: channels(PALETTE.dark.soft) }; // --soft, in each theme

// How high the hammer is, 0 to 1, at a point of the beat (0 is the blow).
function lift(p: number) {
  if (p < 0.1) return Math.sin(p / 0.1 * Math.PI) * 0.07; // a small bounce off the collar
  if (p < 0.8) { const u = (p - 0.1) / 0.7; return u * u * (3 - 2 * u); } // up slowly
  if (p < 0.87) return 1;
  const u = (p - 0.87) / 0.13;
  return 1 - u * u; // down fast
}

export function Thumper() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const machine = useRef<HTMLButtonElement>(null);
  const blows = useRef<number[]>([]); // when each blow landed, in ms
  const covered = useCovered(canvas);
  const [on, setOn] = useState(true);

  useEffect(() => {
    const cv = canvas.current!;
    const btn = machine.current!;
    const g = cv.getContext('2d')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let w = 0, h = 0, dpr = 1, frame = 0;
    // Each grain: where it lies, which way is away from the thumper, how far off it is, its size at rest
    let sand = new Float32Array(0);

    const draw = (now: number) => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.fillStyle = `rgba(${GRAIN[theme()]}, 0.5)`;
      g.beginPath();
      const fronts = blows.current.map(born => (now - born) / 1000 * SPEED);
      for (let i = 0; i < sand.length; i += 6) {
        const d = sand[i + 4];
        let move = 0, swell = 0;
        for (const front of fronts) {
          const x = d - front;
          if (x > WIDTH * 2.4 || x < -WIDTH * 2.4) continue;
          const far = 1 - d / REACH;
          if (far <= 0) continue;
          const a = far * Math.sqrt(far) * Math.exp(-(x * x) / (WIDTH * WIDTH));
          const c = Math.cos(x / WAVE * Math.PI * 2);
          move += a * c;
          swell += a * (0.5 + 0.5 * c);
        }
        const size = sand[i + 5] + swell * 2.2;
        g.rect(sand[i] + sand[i + 2] * move * PUSH - size / 2, sand[i + 1] + sand[i + 3] * move * PUSH - size / 2, size, size);
      }
      g.fill();
    };

    const size = () => {
      w = cv.clientWidth;
      h = cv.clientHeight;
      if (!w || !h) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = w * dpr;
      cv.height = h * dpr;
      // The swell starts where the thumper stands in the sand
      const a = cv.getBoundingClientRect();
      const b = btn.getBoundingClientRect();
      const fx = b.left - a.left + b.width / 2;
      const fy = b.top - a.top + b.height * (112 / 120);

      const grains: number[] = [];
      for (let y = GAP / 2, row = 0; y < h; y += GAP, row++) {
        for (let x = (row % 2) * GAP / 2; x < w; x += GAP) {
          // A grain is never quite on the grid; the same one lands in the same place every time
          const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
          const m = Math.sin(x * 39.346 + y * 11.135) * 24634.6345;
          const px = x + ((n - Math.floor(n)) - 0.5) * GAP * 0.7;
          const py = y + ((m - Math.floor(m)) - 0.5) * GAP * 0.7;
          const dx = px - fx, dy = py - fy;
          const d = Math.hypot(dx, dy) || 1;
          // Ripples at rest: wavering bands, as wind leaves them in sand
          const band = Math.sin((px + Math.sin(py / 90) * 26 + Math.sin(py / 37) * 9) / 30 * Math.PI * 2);
          grains.push(px, py, dx / d, dy / d, d, 0.7 + 1.3 * (0.5 + 0.5 * band) ** 2);
        }
      }
      sand = new Float32Array(grains);
      if (!frame) draw(performance.now());
    };
    const resize = new ResizeObserver(size);
    resize.observe(cv);
    size();
    const untheme = onTheme(() => { if (!frame) draw(performance.now()); }); // a field at rest is drawn once, so it is drawn again in the new colour

    btn.style.setProperty('--lift', on ? '1' : '0'); // at rest and running the hammer is up; switched off it sits down
    if (!covered && !still.matches) {
      // The first blow comes soon after the board is shown
      const t0 = performance.now() - BEAT * 0.72;
      let count = 0;
      const step = (now: number) => {
        if (on) {
          const beats = (now - t0) / BEAT;
          if (Math.floor(beats) > count) { count = Math.floor(beats); blows.current.push(now); }
          btn.style.setProperty('--lift', lift(beats % 1).toFixed(3));
        }
        blows.current = blows.current.filter(born => (now - born) / 1000 * SPEED < REACH + WIDTH * 2.4);
        draw(now);
        // Switched off, the swells already out are left to die away, and then nothing runs
        frame = on || blows.current.length ? requestAnimationFrame(step) : 0;
      };
      frame = requestAnimationFrame(step);
    } else {
      blows.current = [];
      draw(performance.now());
    }

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      untheme();
    };
  }, [on, covered]);

  return (
    <>
      <canvas ref={canvas} className={s.sand} aria-hidden />
      <button ref={machine} type="button" className={s.thumper} aria-pressed={on} aria-label="Thumper" title={on ? 'Stop the thumper' : 'Start the thumper'} onClick={() => setOn(v => !v)}>
        <svg viewBox="0 0 56 120" aria-hidden>
          {/* The sand it stands in */}
          <path d="M3 113q9-4 17-1M36 112q9-3 17 1" />
          {/* The neck the hammer rides on */}
          <path d="M25 40v20M31 40v20" />
          {/* The body: a collar with teeth, a slotted cone, a ribbed foot and the tip */}
          <path className={s.solid} d="M10 59h36l1 8H9z" />
          <path d="M15 59v4M21 59v4M27 59v4M33 59v4M39 59v4" />
          <path className={s.solid} d="M11 67h34l-7 29H18z" />
          <path className={s.slot} d="M19 74l1.6 12M28 74v13M37 74l-1.6 12" />
          <path className={s.solid} d="M18 96h20l-1.5 11h-17z" />
          <path d="M18.4 99h19.2M18.9 102h18.2M19.3 105h17.4" />
          <path className={s.solid} d="M21 107h14l-2 6h-10z" />
          {/* The hammer: a capped cylinder with long slots and a flared underside */}
          <g className={s.hammer}>
            <path className={s.solid} d="M15 44V13a13 9 0 0 1 26 0v31z" />
            <path className={s.slot} d="M21.5 19v18M28 17v20M34.5 19v18" />
            <path className={s.solid} d="M12 44h32l-5 8H17z" />
            <path d="M18 45.5l2.5 5M24 45.5l1 5M32 45.5l-1 5M38 45.5l-2.5 5" />
            <path className={s.solid} d="M22 52h12v6H22z" />
          </g>
        </svg>
      </button>
    </>
  );
}
