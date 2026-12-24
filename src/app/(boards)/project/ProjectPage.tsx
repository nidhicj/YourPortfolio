'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BOARD, openBoard, startLetter } from '../boards/open';
import { SECTIONS, projectHref, type Project } from '../boards/projects';
import { Slot } from '../boards/Slot';
import { DRAWING } from '../work/drawings';
import { FillView, SectionBody } from './blocks';
import s from './project.module.css';

// The small picture under the name: the same clip, picture or drawing as the project's tile on the wall
function Media({ p }: { p: Project }) {
  const clip = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    // A clip plays like a gif, unless the visitor has asked for less motion.
    // It is started here and not by autoplay, which browsers refuse before the clip is known to be muted.
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) clip.current?.play().catch(() => {}); // refused in some browsers; the still stays up
  }, []);
  if (p.drawing) return DRAWING[p.drawing];
  if (!p.tile) return <Slot what="a clip or a picture of this project" className={s.none} />;
  if (p.tile.video) return <video ref={clip} src={p.tile.src} poster={p.tile.poster} aria-label={`${p.name}, a short clip`} muted loop playsInline preload="auto" />;
  // eslint-disable-next-line @next/next/no-img-element -- the pictures are Nidhi's own files, shown as they are
  return <img src={p.tile.src} alt="" />;
}

// `held` is the projects this one holds, if it is a collection. A collection's page
// has no writing of its own: its index is the projects by name, and the one chosen
// is shown beside it, always in full.
export function ProjectPage({ project, next, held }: { project: Project; next: Project; held: Project[] }) {
  const collection = held.length > 0;
  const page = useRef<HTMLDivElement>(null);
  const [chosen, setChosen] = useState(held[0]?.id);
  const [short, setShort] = useState(true);
  const [now, setNow] = useState(0);
  const p = held.find(x => x.id === chosen) ?? project; // the project being read
  const full = collection || !short;
  const shown = SECTIONS.filter(x => full || x.short);
  const more = SECTIONS.filter(x => !x.short).map(x => x.title);

  useEffect(() => {
    page.current!.focus({ preventScroll: true }); // so the keyboard scrolls this page, not the rail under it
    // A link can ask for the full version, or for one project of a collection
    const hash = window.location.hash.slice(1);
    if (hash === 'full') setShort(false);
    else if (held.some(x => x.id === hash)) setChosen(hash);
  }, [held]);

  function choose(value: boolean) {
    setShort(!value);
    window.history.replaceState(null, '', value ? '#full' : window.location.pathname);
  }
  function pick(id: string) {
    setChosen(id);
    setNow(0);
    window.history.replaceState(null, '', `#${id}`);
    page.current!.scrollTo(0, 0);
  }

  const parts = () => page.current!.querySelectorAll('[data-section]');
  // The index marks the section that has reached the upper part of the page
  function mark() {
    const el = page.current!;
    let k = 0;
    parts().forEach((b, i) => { if (b.getBoundingClientRect().top < window.innerHeight * 0.4) k = i; });
    // The last sections are too short to reach the top, so the end of the page marks the last one
    setNow(el.scrollTop + el.clientHeight >= el.scrollHeight - 2 ? Infinity : k);
  }
  function go(i: number) {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    parts()[i].scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  }

  const facts: [string, string | undefined][] = [['Role', p.role], ['Year', p.year], ['Built with', p.stack]];
  const index = (
    <ul className={s.index}>
      {shown.map((x, i) => (
        <li key={x.key}><button type="button" data-now={i === Math.min(now, shown.length - 1) || undefined} onClick={() => go(i)}>{x.title}</button></li>
      ))}
    </ul>
  );

  return (
    <div ref={page} className={s.page} tabIndex={-1} onScroll={mark}>
      <div className={s.frame}>
        <nav className={s.rail} aria-label="This page">
          <Link href="/" className={s.back} onClick={() => openBoard(BOARD.work)}>Back to Work</Link>
          {collection ? (
            // The projects by name. The one being read has its sections listed under it.
            <ul className={s.names}>
              {held.map(x => (
                <li key={x.id}>
                  <button type="button" aria-current={x.id === p.id || undefined} onClick={() => pick(x.id)}>{x.name}</button>
                  {x.id === p.id && index}
                </li>
              ))}
            </ul>
          ) : (
            <>
              <div className={s.toggle} role="group" aria-label="How much to show">
                <button type="button" aria-pressed={!full} onClick={() => choose(false)}>Short</button>
                <button type="button" aria-pressed={full} onClick={() => choose(true)}>Full</button>
              </div>
              {index}
            </>
          )}
        </nav>

        {/* The key gives each project of a collection a fresh column, so a clip starts and no part is carried over */}
        <main key={p.id} className={s.main}>
          {collection && <p className={s.crumb}>{project.name}</p>}
          <h1>{p.name}</h1>
          <p className={s.does}>{p.does}.</p>
          {p.lead ? <FillView fill={p.lead} /> : <div className={s.media} data-light style={{ '--ground': p.ground } as CSSProperties}><Media p={p} /></div>}

          <dl className={s.facts}>
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                {/* What it is built with is a row of tags, one per tool */}
                {label === 'Built with' && value
                  ? <dd className={s.tags}>{value.split(',').map(x => <span key={x}>{x.trim()}</span>)}</dd>
                  : <dd data-unsaid={!value || undefined}>{value ?? 'not written yet'}</dd>}
              </div>
            ))}
          </dl>
          {p.link && <a className={s.btn} data-primary href={p.link.href} target="_blank" rel="noreferrer">{p.link.label} <span aria-hidden>↗</span></a>}

          {/* Every project has the same sections. Short leaves some out; one that is not written yet shows as an empty slot. */}
          {shown.map(x => (
            <section key={x.key} className={s.section} data-section data-lead={x.key === 'overview' || undefined}>
              <h2>{x.title}</h2>
              <SectionBody parts={p.sections[x.key]} slot={x.slot} />
            </section>
          ))}

          {!full && (
            <p className={s.rest}>
              <span>Full adds {more.join(', and ')}.</span> <button type="button" className={s.btn} onClick={() => choose(true)}>Read the full version</button>
            </p>
          )}

          <footer className={s.foot}>
            <Link href="/" className={s.btn} data-primary onClick={() => startLetter({ kind: 3, text: `something like ${p.name}` })}>Ask me about {p.name}</Link>
            <Link href={projectHref(next.id)} className={s.btn}>Next: {next.name} <span aria-hidden>→</span></Link>
          </footer>
        </main>
      </div>
    </div>
  );
}
