'use client';

import { useCallback, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { ACTS, autodocSteps } from '../crew/acts';
import { clamp, RANKS, type Place } from '../crew/Crew';
import { useCrew } from '../crew/useCrew';
import { useGo } from '../Stage';
import { ABOUT, JOURNEY, SKILLS } from './about';
import { BOARD, openBoard } from './open';
import { useProjects } from './projectList';
import { pageOf, type Project } from './projects';
import s from './intro.module.css';

// LOCKED by Nidhi on 2026-12-23: the work list on this board is these six, in
// this order, each with a crew act (crew/acts.ts). A new folder in content/work/
// does not add a row. Do not add, remove or reorder one unless Nidhi asks for
// that row by name.
const LISTED = ['health-coach', 'lumen', 'autodoc', 'research', 'checkin', 'mapper'];

const HELLO = 'Move closer. They are small, and they work for me.';
// A finger cannot move closer without touching: where nothing hovers, the line asks for a tap
const HELLO_TOUCH = 'Tap them. They are small, and they work for me.';
const NO_HOVER = '(hover: none)';
const onHover = (changed: () => void) => {
  const m = window.matchMedia(NO_HOVER);
  m.addEventListener('change', changed);
  return () => m.removeEventListener('change', changed);
};
// By the project's folder name in content/work/. A project without a line here
// says the `says:` line of its project.md, or failing that what it does.
const SAYS: Partial<Record<string, () => ReactNode>> = {
  lumen: () => 'Three lines of answer. Each one ends with the number of whoever said it first.',
  autodoc: autodocSteps,
  research: () => 'Checking every one of them. Anyone without a source steps out.',
  checkin: () => 'Letters out on time. Replies back in, whenever they turn up.',
  mapper: () => 'The wall has a corner, so we bend to fit it.',
};

// The journey is drawn to scale, from its first year to today (to the month,
// so the page and the server agree on it). A job stops where the next one
// starts; study runs beside the jobs, under the scale.
const TODAY = new Date().getFullYear() + new Date().getMonth() / 12;
const FIRST = Math.min(...JOURNEY.map(j => j.from));
const JOBS = JOURNEY.filter(j => !j.study).sort((a, b) => a.from - b.from);
const at = (year: number) => `${((year - FIRST) / (TODAY - FIRST)) * 100}%`;
function until(j: (typeof JOURNEY)[number]) {
  // Study ends on its last year's mark, so 2019 to 2022 reads as 19 to 22.
  if (j.study && j.to !== undefined) return j.to;
  const end = j.to === undefined ? TODAY : Math.min(j.to + 1, TODAY);
  const next = j.study ? undefined : JOBS[JOBS.indexOf(j) + 1];
  return next ? Math.min(end, next.from) : end;
}
// A mark at the start of each year: the first in full, the rest by their last
// two figures, and "now" at the end. A year too close to "now" has no mark.
const TICKS: [number, string][] = [];
for (let y = FIRST; TODAY - y > 0.4; y++) TICKS.push([y, y === FIRST ? `${y}` : `${y}`.slice(2)]);
TICKS.push([TODAY, 'now']);

export function Intro() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const go = useGo();
  const all = useProjects();
  const projects = useMemo(() => LISTED.flatMap(id => all.find(p => p.id === id) ?? []), [all]);
  const [live, setLive] = useState<string | null>(null);
  const [says, setSays] = useState<ReactNode>(null); // null: the crew is at rest and says hello
  const touch = useSyncExternalStore(onHover, () => window.matchMedia(NO_HOVER).matches, () => false);
  const tapped = useRef<string | null>(null);

  // The ranks stand in the room kept for them (.room in intro.module.css): beside
  // the words on a wide board, under the name on a narrow one. They are
  // as large as the room allows and stand on its floor, so the line they say
  // comes straight under the figure. Lumen's answer lines up above the back
  // row, so that much room (HEAD) is kept free over the ranks.
  const place = useCallback((): Place => {
    const HEAD = 112;
    const r = room.current!.getBoundingClientRect();
    const c = canvas.current!.getBoundingClientRect();
    const scale = clamp(Math.min(r.height / (RANKS.h + HEAD + 6), r.width / RANKS.w), 0.3, 1.25);
    return { s: scale, x: r.left - c.left + (r.width - RANKS.w * scale) / 2, y: r.bottom - c.top - (RANKS.h + 6) * scale };
  }, []);
  const crew = useCrew(canvas, place, true);

  function show({ id, says, does }: Project, el: HTMLElement) {
    const c = crew.current;
    if (!c) return;
    // The name itself is the last place the pointer went, for AutoDoc's retelling
    const r = el.getBoundingClientRect();
    const q = canvas.current!.getBoundingClientRect();
    c.trail.push([r.left - q.left + r.width / 2, r.top - q.top + r.height / 2]);
    c.set(ACTS[id] ?? null);
    setLive(id);
    setSays(SAYS[id]?.() ?? says ?? `${does}.`);
  }
  function rest() {
    crew.current?.set(null);
    setLive(null);
    setSays(null);
  }

  // One row of the work list. Pointing at it or tabbing to it sets the crew to
  // work; pressing it goes to the project.
  // Touch has no hover, so the first tap shows and the second one goes. The list
  // is written out twice so that it can drift round without a gap; the second
  // copy is for the eye only.
  const row = (p: Project, copy: boolean) => (
    <button
      key={`${p.id}${copy ? '-again' : ''}`}
      type="button"
      className={s.row}
      data-live={live === p.id || undefined}
      aria-hidden={copy || undefined}
      tabIndex={copy ? -1 : undefined}
      onPointerEnter={e => { if (e.pointerType !== 'touch') show(p, e.currentTarget); }}
      onPointerLeave={e => { if (e.pointerType !== 'touch') rest(); }}
      onFocus={e => { if (e.currentTarget.matches(':focus-visible')) show(p, e.currentTarget); }}
      onBlur={rest}
      onPointerUp={e => { tapped.current = e.pointerType === 'touch' && live !== p.id ? p.id : null; }}
      onClick={e => {
        if (tapped.current === p.id) { tapped.current = null; show(p, e.currentTarget); return; }
        rest();
        go(pageOf(p));
      }}
    >
      <b>{p.name}</b>
      <span>{p.does}</span>
    </button>
  );

  return (
    <div className={s.stage}>
      {/* The first screen: the words about me, and the ranks with their work */}
      <div className={s.first}>
        <canvas ref={canvas} aria-hidden />
        <div className={s.text}>
          <div className={s.words}>
            <div className={s.head}>
              <h1>Nidhi Joshi</h1>
              <p className={s.lead}>AI ENGINEER</p>
              <p className={s.head}>I build AI agents and automations.</p>
              <button type="button" className={s.cta} onClick={() => openBoard(BOARD.contact)}>Contact me</button>
            </div>
            <div className={s.about}>
              <h2>About me</h2>
              {ABOUT.map(x => <p key={x}>{x}</p>)}
            </div>
          </div>
          <div className={s.mid}>
            {/* Empty: the ranks are drawn here, on the canvas behind */}
            <div ref={room} className={s.room} />
            <p className={s.says} role="status">{says ?? (touch ? HELLO_TOUCH : HELLO)}</p>
            <div className={s.work}>
              <div className={s.tuck} data-live={live ? true : undefined}>
                <div className={s.drift}>
                  {[false, true].map(copy => projects.map(p => row(p, copy)))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* One scroll down: my journey drawn to scale, and under it what I work with */}
      <div className={s.side}>
        <section>
          <h2>Journey</h2>
          <div className={s.frame}>
            {/* What each side of the scale holds: work above it, education below */}
            <p className={s.lane}>Work experience</p>
            <p className={s.lane} data-study>Education</p>
            <ol className={s.plot}>
              {JOURNEY.map(j => (
                <li key={j.years} className={s.span} tabIndex={j.at || j.where ? 0 : undefined} data-now={j.now || undefined} data-study={j.study || undefined} style={{ '--a': at(j.from), '--b': at(until(j)) } as CSSProperties}>
                  <span className={s.years}>{j.years}</span>
                  <span className={s.what}>
                    {j.what}
                    {/* Who it was with, and where: closed until the row is pointed at or takes the focus */}
                    {(j.at || j.where) && <span className={s.where}><span>{j.at && <b>{j.at}</b>}{j.where}</span></span>}
                  </span>
                </li>
              ))}
              <li className={s.scale} aria-hidden>
                {TICKS.map(([y, label]) => <span key={label} style={{ '--a': at(y) } as CSSProperties}>{label}</span>)}
              </li>
            </ol>
          </div>
        </section>
        <section>
          <h2>Expertise</h2>
          <dl className={s.kit}>
            {SKILLS.map(g => (
              <div key={g.group}>
                <dt>{g.group}</dt>
                <dd>{g.items.map(x => <span key={x}>{x}</span>)}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
