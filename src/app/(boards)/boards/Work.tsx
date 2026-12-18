'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useGo } from '../Stage';
import { PROJECTS, projectHref, type Project, type ProjectId } from './projects';
import { MARK, RUN } from './Proofs';
import { useCovered } from './useCovered';
import s from './work.module.css';

// The wall is laid in rows of 3, 4, 3, 4. Cells past the last project are
// marked empty, so the wall shows how it grows. Change CELLS to resize it.
const ROWS = [3, 4, 3, 4];
const CELLS = 14;

const clip = (name: string) => <video src={`/prototype/${name}.mp4`} poster={`/prototype/${name}.webp`} muted loop playsInline preload="none" />;
const ART: Record<ProjectId, ReactNode> = {
  lumen: clip('lumen-cut'),
  autodoc: clip('autodoc-cut'),
  research: <Claims />,
  checkin: <Ticks />,
  mapper: clip('projection-mapper'),
};

function rows(): (Project | null)[][] {
  const cells = Array.from({ length: CELLS }, (_, i) => PROJECTS[i] ?? null);
  const out: (Project | null)[][] = [];
  for (let i = 0, k = 0; i < cells.length; k++) {
    const n = ROWS[k % ROWS.length];
    out.push(cells.slice(i, i + n));
    i += n;
  }
  return out;
}
const WALL = rows();

export function Work() {
  const wall = useRef<HTMLDivElement>(null);
  const go = useGo();
  const covered = useCovered(wall);
  const [open, setOpen] = useState<ProjectId>(PROJECTS[0].id);

  // Only the open cell plays, and only while the board can be seen
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    wall.current!.querySelectorAll<HTMLElement>('[data-id]').forEach(cell => {
      const video = cell.querySelector('video');
      if (!video) return;
      if (cell.dataset.id === open && !covered && !still) video.play().catch(() => {}); // refused in some browsers; the still stays up
      else video.pause();
    });
  }, [open, covered]);

  return (
    <div className={s.work}>
      <h2>Work</h2>
      <div ref={wall} className={s.wall}>
        {WALL.map((row, r) => (
          <div key={r} className={s.row} data-open={row.some(p => p?.id === open) || undefined}>
            {row.map((p, i) => p ? (
              // Pointing at a cell stretches it; pressing the stretched cell opens the project
              <button
                key={p.id}
                type="button"
                className={s.cell}
                data-id={p.id}
                data-open={p.id === open || undefined}
                style={{ '--ground': p.ground } as CSSProperties}
                onPointerEnter={e => { if (e.pointerType !== 'touch') setOpen(p.id); }}
                onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setOpen(p.id); }}
                onClick={e => { if (p.id === open) go(projectHref(p.id), e.currentTarget); else setOpen(p.id); }}
              >
                <span className={s.art} aria-hidden>{ART[p.id]}</span>
                <span className={s.label}><b>{p.name}</b> <span>{p.does}</span></span>
              </button>
            ) : (
              <div key={i} className={`${s.cell} ${s.empty}`} data-slot>
                <span className={s.label}>Empty slot: a project</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Research Agent: the 14 claims of one recorded run, each with its verdict ──
const VERDICTS = [
  ...Array<'matched'>(RUN.matched).fill('matched'),
  ...Array<'partial'>(RUN.partial).fill('partial'),
  ...Array<'unchecked'>(RUN.unchecked).fill('unchecked'),
];
function Claims() {
  return (
    <svg viewBox="0 0 560 320" preserveAspectRatio="xMidYMid slice" fill="none">
      {VERDICTS.map((v, i) => (
        <g key={i} transform={`translate(${50 + (i % 7) * 68} ${62 + Math.floor(i / 7) * 100})`}>
          <rect width="56" height="86" rx="4" fill={v === 'matched' ? '#cfe5db' : '#fff'} />
          <path transform="translate(16 30)" d={MARK[v]} stroke={v === 'matched' ? '#1f6256' : '#59645f'} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  );
}

// ─── Check-in Agent: a stretch of the day, one mark per chance to run ────────
function Ticks() {
  const NOW = 37;
  return (
    <svg viewBox="0 0 560 320" preserveAspectRatio="xMidYMid slice">
      {Array.from({ length: 60 }, (_, i) => {
        const tall = i === NOW ? 140 : i % 4 ? 54 : 74;
        return <rect key={i} x={12 + i * 9} y={230 - tall} width="4" height={tall} rx="1" fill={i === NOW ? '#1f6256' : i < NOW ? '#7d6a33' : '#c8b98f'} />;
      })}
    </svg>
  );
}
