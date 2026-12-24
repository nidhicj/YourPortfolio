'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { visit, type VisitAct } from '../crew/acts';
import type { Place } from '../crew/Crew';
import { useCrew } from '../crew/useCrew';
import { useGo } from '../Stage';
import { DRAWING } from '../work/drawings';
import { Fan, Frame, WINDOW } from '../work/windows';
import { useProjects } from './projectList';
import { heldBy, onWall, projectHref, type Project } from './projects';
import { useCovered } from './useCovered';
import s from './work.module.css';

// The wall is a grid of cells of one size (the last is as wide as what is left
// of its row), and has one cell per project: a new
// folder in content/work/ gets its cell here without any other change. The
// projects of a collection share its one cell.

// What a cell shows: one product window, in the frame every cell shares. The
// window is the one the project asks for, or its clip or picture in that
// frame. A collection shows the windows of its projects, fanned out. A
// project with only a drawing shows that, and one with nothing is left in its
// ground colour.
function Art({ p, held }: { p: Project; held: Project[] }) {
  if (p.window) {
    const w = WINDOW[p.window];
    return <Frame title={w.title} dark={w.dark}>{w.body}</Frame>;
  }
  if (p.tile) {
    return (
      <Frame title={p.name} dark={p.dark} bare>
        {p.tile.video
          ? <video src={p.tile.src} poster={p.tile.poster} muted loop playsInline preload="none" />
          // eslint-disable-next-line @next/next/no-img-element -- the pictures are Nidhi's own files, shown as they are
          : <img src={p.tile.src} alt="" loading="lazy" />}
      </Frame>
    );
  }
  if (p.drawing) return DRAWING[p.drawing];
  return held.length > 0 ? <Fan held={held} /> : null;
}

export function Work() {
  const wall = useRef<HTMLDivElement>(null);
  const go = useGo();
  const covered = useCovered(wall);
  const all = useProjects();
  const projects = useMemo(() => onWall(all), [all]);
  const [open, setOpen] = useState<string>(); // the cell being pointed at

  // A few of the crew wait in a row beside the heading, and visit the cell being pointed at
  const canvas = useRef<HTMLCanvasElement>(null);
  const head = useRef<HTMLSpanElement>(null);
  const visiting = useRef<VisitAct>(null);
  const place = useCallback((): Place => {
    const c = canvas.current!.getBoundingClientRect();
    const h = head.current!.getBoundingClientRect();
    return { s: 1, x: h.right - c.left + 30, y: h.bottom - c.top - 5 };
  }, []);
  const crew = useCrew(canvas, place, 'row');
  useEffect(() => {
    const act = visiting.current = visit(canvas.current!, wall.current!);
    crew.current?.set(act);
  }, [crew]);
  useEffect(() => {
    visiting.current?.to(open ? wall.current!.querySelector<HTMLElement>(`[data-id="${CSS.escape(open)}"]`) : null);
  }, [open]);

  // Only the cell being pointed at plays, and only while the board can be seen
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
      <h2><span ref={head}>Work</span></h2>
      <canvas ref={canvas} className={s.crew} aria-hidden />
      <div ref={wall} className={s.wall}>
        {projects.map(p => ({ p, held: heldBy(all, p.id) })).map(({ p, held }) => (
          // Pointing at a cell brings it forward, and its clip plays, until the pointer leaves; pressing a cell opens the project
          <button
            key={p.id}
            type="button"
            className={s.cell}
            data-id={p.id}
            data-open={p.id === open || undefined}
            style={{ '--ground': p.wall ?? p.ground } as CSSProperties}
            onPointerEnter={e => { if (e.pointerType !== 'touch') setOpen(p.id); }}
            onPointerLeave={() => setOpen(undefined)}
            onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setOpen(p.id); }}
            onBlur={() => setOpen(x => (x === p.id ? undefined : x))}
            onClick={e => go(projectHref(p.id), e.currentTarget)}
          >
            <span className={s.art} data-light aria-hidden><span className={s.pic}><Art p={p} held={held} /></span></span>
            {/* A collection says how many projects are behind its tile */}
            {held.length > 0 && (
              <span className={s.count}>
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
                  <rect x="1.75" y="5.75" width="9.5" height="8.5" rx="1.5" />
                  <path d="M4.75 3.25v-.5a1 1 0 0 1 1-1h7.5a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1h-.5" />
                </svg>
                {held.length} projects
              </span>
            )}
            <span className={s.label}><b>{p.name}</b> <span>{p.does}</span></span>
          </button>
        ))}
      </div>
    </div>
  );
}
