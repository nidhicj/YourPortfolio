'use client';

import { useEffect, useRef, useState } from 'react';
import { useCovered } from './useCovered';
import s from './corner.module.css';

// A small machine at the top right of the board that pounds the ground. Each
// blow sends rings across the wall. The rings are drawn on a canvas that lies
// under the blocks, so the wall trembles and the blocks do not.

const BEAT = 2400;    // ms from one blow to the next
const SPEED = 170;    // px a ring travels in a second
const REACH = 1150;   // px at which a ring has faded away
const ECHO = 26;      // px between a ring and the fainter one that follows it
const RING = '89, 100, 95'; // --soft

// How high the hammer is, 0 to 1, at a point of the beat (0 is the blow).
function lift(p: number) {
  if (p < 0.1) return Math.sin(p / 0.1 * Math.PI) * 0.07; // a small bounce off the ground
  if (p < 0.8) { const u = (p - 0.1) / 0.7; return u * u * (3 - 2 * u); } // up slowly
  if (p < 0.87) return 1;
  const u = (p - 0.87) / 0.13;
  return 1 - u * u; // down fast
}

export function Thumper() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const machine = useRef<HTMLButtonElement>(null);
  const rings = useRef<number[]>([]); // when each ring was born, in ms
  const covered = useCovered(canvas);
  const [on, setOn] = useState(true);

  useEffect(() => {
    const cv = canvas.current!;
    const btn = machine.current!;
    const g = cv.getContext('2d')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let w = 0, h = 0, fx = 0, fy = 0, dpr = 1, frame = 0;

    const draw = (radii: number[]) => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.lineWidth = 1;
      for (const r of radii) {
        for (const [back, strength] of [[0, 0.42], [ECHO, 0.2]]) {
          const q = r - back;
          if (q < 6 || q > REACH) continue;
          g.strokeStyle = `rgba(${RING}, ${(strength * (1 - q / REACH) ** 1.6).toFixed(3)})`;
          g.beginPath();
          g.arc(fx, fy, q, 0, Math.PI * 2);
          g.stroke();
        }
      }
    };

    const size = () => {
      w = cv.clientWidth;
      h = cv.clientHeight;
      if (!w || !h) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = w * dpr;
      cv.height = h * dpr;
      // The rings start where the hammer meets the ground
      const a = cv.getBoundingClientRect();
      const b = btn.getBoundingClientRect();
      fx = b.left - a.left + b.width / 2;
      fy = b.top - a.top + b.height * (100 / 108);
      if (still.matches) draw(on ? [150, 330] : []); // two rings that keep still
      else if (!frame) draw(rings.current.map(born => (performance.now() - born) / 1000 * SPEED));
    };
    const resize = new ResizeObserver(size);
    resize.observe(cv);
    size();

    btn.style.setProperty('--lift', '0');
    if (!covered && !still.matches) {
      // The first blow comes soon after the board is shown
      const t0 = performance.now() - BEAT * 0.72;
      let blows = 0;
      const step = (now: number) => {
        if (on) {
          const beats = (now - t0) / BEAT;
          if (Math.floor(beats) > blows) { blows = Math.floor(beats); rings.current.push(now); }
          btn.style.setProperty('--lift', lift(beats % 1).toFixed(3));
        }
        rings.current = rings.current.filter(born => (now - born) / 1000 * SPEED < REACH + ECHO);
        draw(rings.current.map(born => (now - born) / 1000 * SPEED));
        // Switched off, the rings already out are left to fade, and then nothing runs
        frame = on || rings.current.length ? requestAnimationFrame(step) : 0;
      };
      frame = requestAnimationFrame(step);
    }

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, [on, covered]);

  return (
    <>
      <canvas ref={canvas} className={s.rings} aria-hidden />
      <button ref={machine} type="button" className={s.thumper} aria-pressed={on} aria-label="Thumper" title={on ? 'Stop the thumper' : 'Start the thumper'} onClick={() => setOn(v => !v)}>
        <svg viewBox="0 0 44 108" aria-hidden>
          <path d="M5 100h34M22 100v7" />                 {/* the ground, and the spike in it */}
          <path d="M12 100V44h20v56M9 44h26" />            {/* the frame */}
          <g className={s.hammer}>
            <path d="M22 86V26" />
            <circle cx="22" cy="23" r="3" />
            <rect x="16" y="86" width="12" height="14" rx="2" />
          </g>
        </svg>
      </button>
    </>
  );
}
