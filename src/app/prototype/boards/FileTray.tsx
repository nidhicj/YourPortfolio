'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { chapters } from '@/data/chapters';
import { profile } from '@/data/profile';
import { Hairline } from '../figures/Hairline';
import { mountFiles } from '../figures/sources';
import { openProject } from './open';
import { lumenLive } from './sources';
import s from './intro.module.css';

const links = chapters.find(c => c.id === 'hero')!.links!;
const href = (label: string) => links.find(l => l.label === label)!.href;

// Three clicks: two projects, then how to reach Nidhi. A fourth closes the tray.
const FILES: { name: string; card: ReactNode }[] = [
  { name: 'Lumen', card: <Lumen /> },
  { name: 'AutoDoc', card: <AutoDoc /> },
  { name: 'Contact', card: <ContactCard /> },
];

// The pull plays out early, because the board soon covers the drawing. Below
// 0.05 is BoardRail's idle nudge, which should not riffle anything.
const riffle = (pull: number) => Math.min(0.95, Math.max(0, Math.round(((pull - 0.05) / 0.2) * 13) / 13));

export function FileTray() {
  const [open, setOpen] = useState(0);
  const [pulled, setPulled] = useState(0);
  const next = () => setOpen(n => (n + 1) % (FILES.length + 1));

  // Runs on every frame of a drag, but React skips the render unless the value changes.
  const onPull = useCallback((pull: number) => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPulled(still ? 0 : riffle(pull));
  }, []);

  return (
    <div className={s.tray}>
      {/* Clicking the drawing is a shortcut for the mouse. The button under it does
          the same for keyboards and screen readers, so this needs no role. */}
      <div className={s.drawing} onClick={next}>
        <Hairline
          label="Line drawing of a tray of files. Three of them open."
          mount={mountFiles}
          value={open + pulled}
          onPull={onPull}
        />
      </div>
      <div className={s.trayBar}>
        <button type="button" className={s.textLink} onClick={next}>
          {open === 0 ? 'Click the files' : open < FILES.length ? 'Next file' : 'Close the files'}
        </button>
        <span className={s.tabs}>
          {FILES.map((f, i) => (
            <button key={f.name} type="button" aria-label={`Open file ${i + 1}, ${f.name}`} aria-pressed={open === i + 1} onClick={() => setOpen(i + 1)} />
          ))}
        </span>
      </div>
      <div className={s.slot} aria-live="polite">
        {open === 0 && <p className={s.inside}>Two projects and my contact card are inside</p>}
        {open > 0 && <article key={open} className={s.file} aria-label={FILES[open - 1].name}>{FILES[open - 1].card}</article>}
      </div>
    </div>
  );
}

function Lumen() {
  const video = useRef<HTMLVideoElement>(null);
  // Started from code rather than autoPlay, so that people who asked for less motion get a still.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    video.current?.play().catch(() => {}); // a browser may refuse; the still is fine
  }, []);
  return (
    <div className={s.project}>
      {/* The answer, cut from lumen-demo.webm: jumping into the full recording took seconds */}
      <video ref={video} src="/prototype/lumen-answer.webm" poster="/prototype/lumen-answer.webp" muted loop playsInline aria-label="Recording of Lumen answering a question about a PDF" />
      <div>
        <h3>Lumen</h3>
        <p>Ask your documents a question and get an answer with numbered sources.</p>
        <p className={s.fileLinks}>
          <a href={lumenLive.href} target="_blank" rel="noreferrer">{lumenLive.label}</a>
          <button type="button" onClick={() => openProject('lumen')}>How it works</button>
        </p>
      </div>
    </div>
  );
}

function AutoDoc() {
  return (
    <div className={s.project}>
      {/* Stands in for a screenshot until there is one */}
      <ol className={s.recipe}>
        {['Record clicks', 'Take screenshots', 'Blur personal details', 'Export the guide'].map(x => <li key={x}>{x}</li>)}
      </ol>
      <div>
        <h3>AutoDoc</h3>
        <p>Do a task once in Chrome and get a step-by-step guide to it.</p>
        <p className={s.fileLinks}><button type="button" onClick={() => openProject('autodoc')}>How it works</button></p>
      </div>
    </div>
  );
}

function ContactCard() {
  const email = href('Email').replace('mailto:', '');
  return (
    <div className={s.person}>
      <Image src="/photo.jpg" alt="Nidhi Joshi" width={469} height={532} unoptimized />
      <div>
        <h3>{profile.name}</h3>
        <a href={`mailto:${email}`}>{email}</a>
        <p className={s.fileLinks}>
          <a href={href('LinkedIn')} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={href('GitHub')} target="_blank" rel="noreferrer">GitHub</a>
          <a href={href('Resume')} target="_blank" rel="noreferrer">Résumé</a>
        </p>
      </div>
    </div>
  );
}
