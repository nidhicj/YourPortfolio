'use client';

import { useEffect, useId, useRef } from 'react';
import gsap from 'gsap';
import s from './arcs.module.css';

// The bronze arcs: one set of rings, each drawn only part of the way round. The
// loose ends follow the pointer, the inner rings first, so they trail like a wake.

const RINGS = 15;
const CX = 60, CY = 250;        // centre of the rings, in a 600 x 800 drawing
const R0 = 330, STEP = 13;      // innermost radius, and the space between rings
const START = -74;              // degrees; every ring begins above the frame
const MIN = -22, MAX = 84;      // how far round a loose end may go
const SETTLED = 0.02;

// Where the ends rest: long and short by turns, so the edge looks cut by hand.
const REST = Array.from({ length: RINGS }, (_, i) => 50 + 20 * Math.sin(i * 0.55) - i * 1.6);
const SPEED = REST.map((_, i) => 7 - i * 0.36); // higher catches up sooner

const at = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(CX + r * Math.cos(a)).toFixed(1)} ${(CY + r * Math.sin(a)).toFixed(1)}`;
};
const arc = (i: number, end: number) => {
  const r = R0 + i * STEP;
  return `M${at(r, START)}A${r} ${r} 0 0 1 ${at(r, end)}`; // always under 180°, so the short way round
};

export function Arcs({ quiet = false }: { quiet?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const id = `arc${useId().replace(/[^\w-]/g, '')}`;

  useEffect(() => {
    const svg = ref.current!;
    const board = svg.closest<HTMLElement>('[data-scroller]');
    if (!board || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const paths = [...svg.querySelectorAll('path')];
    const now = REST.map(() => START + 1);
    let goal = REST;

    function tick(_time: number, ms: number) {
      let moving = false;
      now.forEach((v, i) => {
        // Exponential catch-up: the same speed on a 60 Hz and a 120 Hz screen.
        const next = v + (goal[i] - v) * (1 - Math.exp((-SPEED[i] * ms) / 1000));
        now[i] = Math.abs(goal[i] - next) < SETTLED ? goal[i] : next;
        if (now[i] !== v) { moving = true; paths[i].setAttribute('d', arc(i, now[i])); }
      });
      if (!moving) gsap.ticker.remove(tick); // costs nothing while still
    }
    const wake = () => gsap.ticker.add(tick); // adding it twice is harmless

    function onMove(e: PointerEvent) {
      if (e.pointerType !== 'mouse') return; // on touch a swipe moves the boards
      const toDrawing = svg.getScreenCTM();
      if (!toDrawing) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(toDrawing.inverse());
      const angle = (Math.atan2(p.y - CY, p.x - CX) * 180) / Math.PI;
      // Keep half of each ring's own unevenness, or the ends would line up.
      goal = REST.map(r => Math.min(MAX, Math.max(MIN, angle + (r - 36) * 0.5)));
      wake();
    }
    const onLeave = () => { goal = REST; wake(); };

    // They draw themselves in the first time the board comes into view.
    now.forEach((v, i) => paths[i].setAttribute('d', arc(i, v)));
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { wake(); seen.disconnect(); }
    });
    seen.observe(svg);
    board.addEventListener('pointermove', onMove);
    board.addEventListener('pointerleave', onLeave);
    return () => {
      seen.disconnect();
      gsap.ticker.remove(tick);
      board.removeEventListener('pointermove', onMove);
      board.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <svg ref={ref} className={quiet ? `${s.arcs} ${s.quiet}` : s.arcs} viewBox="0 0 600 800" preserveAspectRatio="xMaxYMin slice" aria-hidden>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="300" y1="0" x2="420" y2="800">
        <stop offset="0" /><stop offset="1" />
      </linearGradient>
      {REST.map((end, i) => <path key={i} d={arc(i, end)} stroke={`url(#${id})`} />)}
    </svg>
  );
}
