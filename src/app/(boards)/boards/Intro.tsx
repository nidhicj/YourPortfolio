'use client';

import { useCallback, useRef, useState, type ReactNode } from 'react';
import { ACTS, autodocSteps } from '../crew/acts';
import type { Place } from '../crew/Crew';
import { useCrew } from '../crew/useCrew';
import { useGo } from '../Stage';
import { project, projectHref, type ProjectId } from './projects';
import { Slot } from './Slot';
import s from './intro.module.css';

const HELLO = 'Move closer. They are small, and they work for me.';
const SAYS: Record<ProjectId, () => ReactNode> = {
  lumen: () => <>Am I thinking? Hand on chin <sup>1</sup>, eyes on you <sup>2</sup>.</>,
  autodoc: autodocSteps,
  research: () => 'Checking every one of them. Anything without a source drops out.',
  checkin: () => 'Letters out on time. Replies back in, whenever they turn up.',
  mapper: () => 'The wall has a corner, so I bend to fit it.',
};

export function Intro() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const go = useGo();
  const [live, setLive] = useState<ProjectId | null>(null);
  const [says, setSays] = useState<ReactNode>(HELLO);
  const tapped = useRef<ProjectId | null>(null);

  // Beside the words on a wide board, under them on a narrow one
  const place = useCallback((W: number, H: number): Place => {
    if (W < 860) {
      const top = words.current ? words.current.offsetTop + words.current.offsetHeight : 300;
      const scale = Math.max(0.3, Math.min(W * 0.92 / 469, (H - top - 40) / 532));
      return { s: scale, x: (W - 469 * scale) / 2, y: H - 30 - 516 * scale };
    }
    const scale = Math.max(0.3, Math.min((H - 70) / 532, W * 0.42 / 469, 1.35));
    return { s: scale, x: Math.min(W - 469 * scale - 70 * scale, W * 0.5 + 30), y: H - 34 - 516 * scale };
  }, []);
  const crew = useCrew(canvas, place);

  function show(id: ProjectId, el: HTMLElement) {
    const c = crew.current;
    if (!c) return;
    // The name itself is the last place the pointer went, for AutoDoc's retelling
    const r = el.getBoundingClientRect();
    const q = canvas.current!.getBoundingClientRect();
    c.trail.push([r.left - q.left + r.width / 2, r.top - q.top + r.height / 2]);
    c.set(ACTS[id]);
    setLive(id);
    setSays(SAYS[id]());
  }
  function rest() {
    crew.current?.set(null);
    setLive(null);
    setSays(HELLO);
  }

  // A project's name inside the sentence. Pointing at it or tabbing to it sets
  // the crew to work; pressing it goes to the project. Touch has no hover, so
  // the first tap shows and the second one goes.
  const name = (id: ProjectId, text = project(id).name) => (
    <button
      type="button"
      className={s.name}
      data-live={live === id || undefined}
      onPointerEnter={e => { if (e.pointerType !== 'touch') show(id, e.currentTarget); }}
      onPointerLeave={e => { if (e.pointerType !== 'touch') rest(); }}
      onFocus={e => { if (e.currentTarget.matches(':focus-visible')) show(id, e.currentTarget); }}
      onBlur={rest}
      onPointerUp={e => { tapped.current = e.pointerType === 'touch' && live !== id ? id : null; }}
      onClick={e => {
        if (tapped.current === id) { tapped.current = null; show(id, e.currentTarget); return; }
        rest();
        go(projectHref(id));
      }}
    >
      {text}
    </button>
  );

  return (
    <div className={s.stage}>
      <canvas ref={canvas} aria-hidden />
      <div ref={words} className={s.words}>
        <h1>Nidhi Joshi</h1>
        <p>AI engineer</p>
        <p className={s.text}>
          I build AI agents and automations: {name('lumen')}, {name('autodoc')}, a {name('research', 'research agent')},
          a {name('checkin', 'check-in agent')} and a {name('mapper', 'projection mapper')}.
        </p>
        <Slot what="the intro, in your words" className={s.slot} />
        {/* Past work, as one line of history: src/data/chapters.ts, the about chapter */}
        <p className={s.past}>
          Before this I was an AI/ML engineer at Escarda Technologies in Berlin, from 2023 to 2024, working on weed
          detection. I have a master&rsquo;s in Information Technology from the University of Stuttgart.
        </p>
        <p className={s.says} role="status">{says}</p>
      </div>
    </div>
  );
}
