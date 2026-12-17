'use client';

import { useEffect, useRef, useState } from 'react';
import { chapters } from '@/data/chapters';
import { profile } from '@/data/profile';
import { Arcs } from '../figures/Arcs';
import { Status } from './artifacts';
import s from './boards.module.css';

const cta = chapters.find(c => c.id === 'cta')!;
// hero.links, because the GitHub and LinkedIn links on the cta chapter are unfinished
const links = chapters.find(c => c.id === 'hero')!.links!;
const email = links.find(l => l.label === 'Email')!.href.replace('mailto:', '');

type CopyState = 'idle' | 'copied' | 'failed';
const LABEL: Record<CopyState, string> = { idle: 'Copy email', copied: 'Copied', failed: 'Copy failed' };
const ANNOUNCE: Record<CopyState, string> = {
  idle: '', copied: 'Email address copied', failed: 'Copying failed. Select the address instead.',
};

export function Contact() {
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    let next: CopyState = 'copied';
    try { await navigator.clipboard.writeText(email); } // also throws where clipboard is missing
    catch { next = 'failed'; }
    setState(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2000);
  }

  return (
    <div className={s.contact}>
      <Arcs />
      <p className={s.available}><Status tone="passed">{profile.status}</Status></p>
      <h2>{cta.title.split('\n').map(line => <span key={line}>{line} </span>)}</h2>
      <div className={s.emailRow}>
        <a href={`mailto:${email}`}>{email}</a>
        {/* Every label is laid out on top of the others, so the width never changes */}
        <button type="button" className={s.copy} onClick={copy} aria-label={LABEL.idle}>
          {(Object.keys(LABEL) as CopyState[]).map(k => <span key={k} data-on={k === state} aria-hidden>{LABEL[k]}</span>)}
        </button>
        <span role="status" className={s.srOnly}>{ANNOUNCE[state]}</span>
      </div>
      <nav className={s.links} aria-label="Elsewhere">
        {links.filter(l => l.label !== 'Email').map(l => (
          <a key={l.label} href={l.href} target="_blank" rel="noreferrer">{l.label === 'Resume' ? 'Résumé' : l.label}</a>
        ))}
      </nav>
    </div>
  );
}
