'use client';

import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { ACTS, autodocSteps } from '../crew/acts';
import { clamp, RANKS, type Place } from '../crew/Crew';
import { useCrew } from '../crew/useCrew';
import { useGo } from '../Stage';
import { useProjects } from './projectList';
import { heldBy, pageOf, type Project } from './projects';
import { Slot } from './Slot';
import s from './intro.module.css';

// How much of a work row shows beside the Work tab; the rest is tucked under it.
// Keep in step with .row in intro.module.css: 293px wide, 88px tucked, 20px of air.
const SEEN = 293 - 88 + 20;

const HELLO = 'Move closer. They are small, and they work for me.';
// By the project's folder name in content/work/. A project without a line here
// says the `says:` line of its project.md, or failing that what it does.
const SAYS: Partial<Record<string, () => ReactNode>> = {
  lumen: () => 'Three lines of answer. Each one ends with the number of whoever said it first.',
  autodoc: autodocSteps,
  research: () => 'Checking every one of them. Anyone without a source steps out.',
  checkin: () => 'Letters out on time. Replies back in, whenever they turn up.',
  mapper: () => 'The wall has a corner, so we bend to fit it.',
};

export function Intro() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const go = useGo();
  // Every project has a row here. A collection is only a tile on the wall, so it has none.
  const all = useProjects();
  const projects = useMemo(() => all.filter(p => !heldBy(all, p.id).length), [all]);
  const [live, setLive] = useState<string | null>(null);
  const [says, setSays] = useState<ReactNode>(HELLO);
  const tapped = useRef<string | null>(null);

  // The ranks stand between the words and the work list on a wide board, under
  // them on a narrow one. Lumen's answer lines up above the back row, so that
  // much room (HEAD) is kept free over the ranks.
  const place = useCallback((W: number, H: number): Place => {
    const HEAD = 112;
    let p: Place;
    if (W < 980) {
      const top = text.current ? text.current.offsetTop + text.current.offsetHeight : 300;
      const scale = clamp(Math.min(W * 0.92 / RANKS.w, (H - top - 90) / (RANKS.h + HEAD)), 0.3, 1.2);
      p = { s: scale, x: (W - RANKS.w * scale) / 2, y: H - 74 - RANKS.h * scale }; // clear of the hint at the foot of the board
    } else {
      const left = words.current ? words.current.offsetLeft + words.current.offsetWidth : 360;
      const room = W - SEEN - left;
      const scale = clamp(Math.min((H - 110) / (RANKS.h + HEAD), (room - 24) / RANKS.w), 0.3, 1.5);
      const tall = (RANKS.h + HEAD) * scale + 56; // the answer, the ranks, and the line under the figure
      p = { s: scale, x: left + (room - RANKS.w * scale) / 2, y: (H - tall) / 2 + HEAD * scale };
    }
    // The line under the figure needs to know where the ranks stand
    const at = canvas.current?.parentElement?.style;
    at?.setProperty('--px', `${p.x}px`);
    at?.setProperty('--pw', `${RANKS.w * p.s}px`);
    at?.setProperty('--pb', `${p.y + (RANKS.h + 6) * p.s}px`);
    return p;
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
    setSays(HELLO);
  }

  // One row of the work list. Pointing at it or tabbing to it slides it out from
  // under the Work tab and sets the crew to work; pressing it goes to the project.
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
      <canvas ref={canvas} aria-hidden />
      <div ref={text} className={s.text}>
        <div ref={words} className={s.words}>
          <h1>Nidhi Joshi</h1>
          <p>AI engineer</p>
          <Slot what="the intro, in your words" className={s.slot} />
          {/* Past work, as one line of history: src/data/chapters.ts, the about chapter */}
          <p className={s.past}>
            Before this I was an AI/ML engineer at Escarda Technologies in Berlin, from 2023 to 2024, working on weed
            detection. I have a master&rsquo;s in Information Technology from the University of Stuttgart.
          </p>
          <Slot what="how you can be useful to a client" className={s.slot} />
        </div>
        <div className={s.work}>
          <p className={s.lead}>I build AI agents and automations.</p>
          <div className={s.tuck} data-live={live ? true : undefined}>
            <div className={s.drift}>
              {[false, true].map(copy => projects.map(p => row(p, copy)))}
            </div>
          </div>
        </div>
        <p className={s.says} role="status">{says}</p>
      </div>
    </div>
  );
}
