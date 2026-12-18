'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { BOARD, openBoard, startLetter } from '../boards/open';
import { PROJECTS, project, projectHref, type ProjectId } from '../boards/projects';
import { BlockView } from './blocks';
import { Cited } from './exhibits/Cited';
import { Day } from './exhibits/Day';
import { Recording } from './exhibits/Recording';
import { Run } from './exhibits/Run';
import { Warp } from './exhibits/Warp';
import s from './project.module.css';

// Every project opens with a working piece of itself
const EXHIBIT: Record<ProjectId, ReactNode> = {
  lumen: <Cited />,
  autodoc: <Recording />,
  research: <Run />,
  checkin: <Day />,
  mapper: <Warp />,
};

export function ProjectPage({ id }: { id: ProjectId }) {
  const p = project(id);
  const next = PROJECTS[(PROJECTS.findIndex(x => x.id === id) + 1) % PROJECTS.length];
  const page = useRef<HTMLDivElement>(null);
  const chapters = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    page.current!.focus({ preventScroll: true }); // so the keyboard scrolls this page, not the rail under it
    if (window.location.hash === '#full') setFull(true); // a link can ask for the full version
  }, []);

  function choose(value: boolean) {
    setFull(value);
    window.history.replaceState(null, '', value ? '#full' : window.location.pathname);
    if (!value) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Wait for the chapters to be on the page before scrolling to them
    requestAnimationFrame(() => chapters.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }));
  }

  // The index marks the chapter that has reached the upper part of the page
  function mark() {
    const blocks = chapters.current?.querySelectorAll('[data-block]');
    if (!blocks) return;
    let k = 0;
    blocks.forEach((b, i) => { if (b.getBoundingClientRect().top < window.innerHeight * 0.45) k = i; });
    setNow(k);
  }

  return (
    <div ref={page} className={s.page} tabIndex={-1} onScroll={mark}>
      <header className={s.head}>
        <Link href="/prototype" onClick={() => openBoard(BOARD.work)}>Work / {p.name}</Link>
        <div className={s.toggle} role="group" aria-label="How much to show">
          <button type="button" aria-pressed={!full} onClick={() => choose(false)}>Short</button>
          <button type="button" aria-pressed={full} onClick={() => choose(true)}>Full</button>
        </div>
      </header>

      <div className={s.exhibit} style={{ '--ground': p.ground, '--on': p.ink ?? '#1d2523' } as CSSProperties}>{EXHIBIT[id]}</div>

      <section className={s.summary}>
        <div>
          <h1>{p.name}</h1>
          <p>{p.does}.</p>
          <p className={s.stack}>{p.stack}</p>
          {p.link && <p><a href={p.link.href} target="_blank" rel="noreferrer">{p.link.label}</a></p>}
        </div>
        <div className={s.points}>
          {p.points.map(([title, text]) => <div key={title}><h2>{title}</h2><p>{text}</p></div>)}
        </div>
      </section>

      {full && (
        <div ref={chapters} className={s.chapters}>
          <nav className={s.index} style={{ gridRow: `1 / span ${p.chapters.length}` }} aria-label="Chapters">
            {p.chapters.map((b, i) => (
              <button key={b.title} type="button" data-now={i === now || undefined}
                onClick={() => chapters.current!.querySelectorAll('[data-block]')[i].scrollIntoView({ behavior: 'smooth' })}>
                {b.title}
              </button>
            ))}
          </nav>
          {p.chapters.map(b => <BlockView key={b.title} block={b} />)}
        </div>
      )}

      <footer className={s.foot}>
        <Link href="/prototype" onClick={() => startLetter({ kind: 3, text: `something like ${p.name}` })}>
          Ask me about {p.name}<small>Starts a letter for you</small>
        </Link>
        <Link href={projectHref(next.id)}>Next: {next.name}<small>{next.does}</small></Link>
      </footer>
    </div>
  );
}
