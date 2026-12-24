import type { ReactNode } from 'react';
import type { Drawing } from '../boards/projects';
import { MARK, RUN } from '../boards/Proofs';

// The wall tiles that are drawn in code. A project.md asks for one by name
// (`drawing: claims`). To add one: write it here, add its name to the list in
// boards/projects.ts and to DRAWING at the foot of this file.

// ─── Research Agent: the 14 claims of one recorded run, each with its verdict ──
const VERDICTS = [
  ...Array<'matched'>(RUN.matched).fill('matched'),
  ...Array<'partial'>(RUN.partial).fill('partial'),
  ...Array<'unchecked'>(RUN.unchecked).fill('unchecked'),
];
export function Claims() {
  return (
    <svg viewBox="0 0 560 320" preserveAspectRatio="xMidYMid slice" fill="none">
      {VERDICTS.map((v, i) => (
        <g key={i} transform={`translate(${50 + (i % 7) * 68} ${62 + Math.floor(i / 7) * 100})`}>
          <rect width="56" height="86" rx="4" fill={v === 'matched' ? 'var(--live-tint)' : 'var(--paper)'} />
          <path transform="translate(16 30)" d={MARK[v]} stroke={v === 'matched' ? 'var(--live)' : 'var(--soft)'} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  );
}

// ─── Check-in Agent: a stretch of the day, one mark per chance to run ────────
export function Ticks() {
  const NOW = 37;
  return (
    <svg viewBox="0 0 560 320" preserveAspectRatio="xMidYMid slice">
      {Array.from({ length: 60 }, (_, i) => {
        const tall = i === NOW ? 140 : i % 4 ? 54 : 74;
        return <rect key={i} x={12 + i * 9} y={230 - tall} width="4" height={tall} rx="1" fill={i === NOW ? 'var(--live)' : i < NOW ? 'var(--warn-ink)' : 'var(--faint)'} />;
      })}
    </svg>
  );
}

/** `drawing:` a wall tile that is drawn and not filmed */
export const DRAWING: Record<Drawing, ReactNode> = {
  claims: <Claims />,
  ticks: <Ticks />,
};
