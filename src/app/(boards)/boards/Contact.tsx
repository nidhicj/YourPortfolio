'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { envelope, PAL, type Act, type Place, type Point } from '../crew/Crew';
import { useCrew } from '../crew/useCrew';
import { email, href } from './contactLinks';
import { LETTER, type Draft } from './open';
import s from './contact.module.css';

// The letter's first line. Pressing the green word steps through these.
const KINDS = [
  { pre: 'Every', pick: 'day', task: true },
  { pre: 'Every', pick: 'week', task: true },
  { pre: 'Every', pick: 'month', task: true },
  { pre: 'I want to talk', pick: 'about', task: false },
];
const CARRIERS = 22;     // agents under the envelope
const GRAB = 50;         // px around the envelope that count as holding it
const FOLD = 430;        // ms the note takes to shrink into an envelope

type Phase = 'write' | 'carry' | 'home';
type CopyState = 'idle' | 'copied' | 'failed';
const COPY: Record<CopyState, string> = { idle: 'Copy', copied: 'Copied', failed: 'Copy failed' };

// The portrait stands in the middle of the board's right half, or small in the corner on a narrow board
function place(W: number, H: number): Place {
  if (W < 860) {
    const scale = Math.max(0.25, Math.min(0.5, (H - 400) / 532));
    return { s: scale, x: W - 469 * scale - 10, y: H - 116 - 516 * scale }; // clear of the links, which take two rows here
  }
  const scale = Math.max(0.3, Math.min((H - 110) / 532, W * 0.34 / 469, 1.1));
  return { s: scale, x: W * 0.75 - 469 * scale / 2, y: H / 2 - 280 * scale }; // her dots start 44 down the 516 box, so their middle is 280
}

export function Contact() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const note = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const crew = useCrew(canvas, place);

  const [kind, setKind] = useState(1);
  const [text, setText] = useState('');
  const [phase, setPhaseState] = useState<Phase>('write');
  const [folded, setFolded] = useState(false);
  const [copy, setCopy] = useState<CopyState>('idle');
  const timers = useRef<number[]>([]);

  // The canvas reads these every frame, so they live outside React's state
  const live = useRef({ phase: 'write' as Phase, env: [0, 0] as Point, held: false, done: 0, mail: '' });
  const setPhase = (p: Phase) => { live.current.phase = p; setPhaseState(p); };

  const k = KINDS[kind];
  const what = text.trim();
  const body = k.task
    ? `Hi Nidhi,\n\n${k.pre} ${k.pick} I have to ${what}. Could an agent do it?`
    : `Hi Nidhi,\n\n${k.pre} ${k.pick} ${what}.`;
  const mail = `mailto:${email}?subject=${encodeURIComponent(what)}&body=${encodeURIComponent(body)}`;
  useEffect(() => { live.current.mail = mail; }, [mail]);

  // ── What the crew does on this board ──
  useEffect(() => {
    const c = crew.current!;
    const state = live.current;
    const el = stage.current!;
    let noteBox = { left: 0, top: 0, width: 0, height: 0 };
    let peek = 3;

    const arrive = () => {
      state.phase = 'home';
      state.done = performance.now() / 1000;
      setPhaseState('home');
      // Browsers may refuse this so long after the click; the link on screen does the same
      window.location.href = state.mail;
    };

    const job: Act = {
      // Runs first every frame, so measure here once and not per agent
      under() {
        const n = note.current!.getBoundingClientRect();
        const b = canvas.current!.getBoundingClientRect();
        noteBox = { left: n.left - b.left, top: n.top - b.top, width: n.width, height: n.height };
        const field = input.current!;
        // A few wait under the letter. More come to look as you write.
        peek = document.activeElement === field || field.value ? 6 + field.value.length : 3;
      },
      worker(i, t, T, crew) {
        T.free = true;
        const me = crew.workers[i];
        if (state.phase === 'write') {
          if (i >= Math.min(34, peek)) return false;
          T.x = noteBox.left + 18 + i * (noteBox.width - 36) / 33;
          T.y = noteBox.top + noteBox.height + 9 - Math.abs(Math.sin(t * 3 + i * 1.7)) * 2.4;
          T.r = 5.2;
          T.k = 0.016 + (i % 5) * 0.003;
          if (me) me.look = [noteBox.left + noteBox.width / 2, noteBox.top + 90];
          return true;
        }
        if (me) me.look = null;
        if (i >= CARRIERS || state.phase === 'home') return false;
        T.x = state.env[0] + (i % 11 - 5) * 6.6;
        T.y = state.env[1] + 27 + Math.floor(i / 11) * 9 - Math.abs(Math.sin(t * 10 + i)) * 2.5;
        T.r = 4.9;
        T.k = state.held ? 0.03 + (i % 6) * 0.006 : 0.07; // they straggle after a letter that was taken from them
        return true;
      },
      // When the letter arrives, a ripple runs out through the portrait from the hand
      dot(d, _t, T, crew) {
        if (state.phase !== 'home') return;
        const hand = crew.at(190, 280);
        const wave = (performance.now() / 1000 - state.done) * 340 - Math.hypot(d.hx - hand[0], d.hy - hand[1]);
        if (wave > 0 && wave < 120) { T.y -= Math.sin(wave / 120 * Math.PI) * 16; T.c = 1; }
      },
      over(g, t, crew) {
        if (state.phase !== 'carry') return;
        const hand = crew.at(170, 300);
        const [x, y] = state.env;
        // The letter moves only as fast as the agents that have got under it
        let near = 0;
        for (let i = 0; i < CARRIERS; i++) {
          const d = crew.workers[i];
          if (d && Math.hypot(d.x - x, d.y - y - 28) < 46) near++;
        }
        if (!state.held && near > 12) {
          const dx = hand[0] - x, dy = hand[1] - y, far = Math.hypot(dx, dy);
          if (far < 14) { arrive(); return; }
          const v = Math.min(2.1, far * 0.05) * (near / CARRIERS);
          state.env = [x + dx / far * v, y + dy / far * v];
        }
        envelope(g, state.env[0], state.env[1] + (state.held ? 0 : Math.sin(t * 10) * 1.2), 76, PAL.live, state.held ? -0.08 : Math.sin(t * 5) * 0.04);
      },
    };
    c.set(job);

    // ── Taking the letter from them ──
    // Plain listeners, not React's: these must run before the rail's own, which
    // sit between this board and React's root and would start a swipe.
    const where = (e: { clientX: number; clientY: number }): Point => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const over = (p: Point) => state.phase === 'carry' && Math.hypot(p[0] - state.env[0], p[1] - state.env[1]) < GRAB;
    const down = (e: PointerEvent) => {
      if (!over(where(e))) return;
      e.stopPropagation();
      state.held = true;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = 'grabbing';
    };
    const move = (e: PointerEvent) => {
      const p = where(e);
      if (state.held) state.env = p;
      else el.style.cursor = over(p) ? 'grab' : '';
    };
    const up = () => { state.held = false; el.style.cursor = ''; };
    const touch = (e: TouchEvent) => { if (e.touches.length === 1 && over(where(e.touches[0]))) e.stopPropagation(); };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('touchstart', touch, { passive: true });
    return () => {
      c.set(null);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('touchstart', touch);
    };
  }, [crew]);

  // A project page can start the letter: "Ask me about Lumen"
  useEffect(() => {
    const start = (e: Event) => {
      const draft = (e as CustomEvent<Draft>).detail;
      setKind(draft.kind);
      setText(draft.text);
      setFolded(false);
      live.current.phase = 'write';
      setPhaseState('write');
    };
    window.addEventListener(LETTER, start);
    const pending = timers.current;
    return () => { window.removeEventListener(LETTER, start); pending.forEach(t => window.clearTimeout(t)); };
  }, []);

  function send(e: FormEvent) {
    e.preventDefault();
    if (!what) { input.current!.focus(); return; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // No carrying: the letter is simply delivered
      setFolded(true);
      live.current.done = performance.now() / 1000;
      setPhase('home');
      window.location.href = mail;
      return;
    }
    const n = note.current!.getBoundingClientRect();
    const b = canvas.current!.getBoundingClientRect();
    const from: Point = [n.left - b.left + n.width / 2, n.top - b.top + n.height / 2];
    input.current!.blur();
    setFolded(true);
    timers.current.push(window.setTimeout(() => { live.current.env = from; setPhase('carry'); }, FOLD));
  }

  function again() {
    setText('');
    setFolded(false);
    setPhase('write');
  }

  async function copyEmail() {
    let next: CopyState = 'copied';
    try { await navigator.clipboard.writeText(email); } // also throws where the clipboard is missing
    catch { next = 'failed'; }
    setCopy(next);
    timers.current.push(window.setTimeout(() => setCopy('idle'), 2000));
  }

  return (
    <div ref={stage} className={s.stage} data-phase={phase}>
      <canvas ref={canvas} aria-hidden />
      <h2 className={s.srOnly}>Contact</h2>

      <div className={s.desk}>
      <form ref={note} className={s.note} data-gone={folded || undefined} inert={folded} onSubmit={send}>
        <p className={s.lines}>
          Hi Nidhi,<br />
          {k.pre}{' '}
          <button type="button" className={s.pick} aria-label={`${k.pick}. Press to change`} onClick={() => setKind((kind + 1) % KINDS.length)}>{k.pick}</button>
          {k.task && ' I have to'}
          <input
            ref={input}
            type="text"
            value={text}
            maxLength={60}
            autoComplete="off"
            aria-label={k.task ? 'The job' : 'What about'}
            placeholder={k.task ? 'copy invoices into a sheet' : 'an idea I have'}
            onChange={e => setText(e.target.value)}
            // The rail moves boards on the arrow keys. In here they move the cursor.
            onKeyDown={e => { if (e.key !== 'Tab') e.stopPropagation(); }}
          />
          {k.task && 'Could an agent do it?'}
        </p>
        <button type="submit" className={s.go}>Give it to the crew</button>
      </form>


      <ul className={s.links}>
        <li className={s.mail}>
          <a href={`mailto:${email}`}>{email}</a>
          <button type="button" onClick={copyEmail}>{COPY[copy]}</button>
          <span role="status" className={s.srOnly}>{copy === 'copied' ? 'Email address copied' : copy === 'failed' ? 'Copying failed. Select the address instead.' : ''}</span>
        </li>
        <li><a href={href('LinkedIn')} target="_blank" rel="noreferrer">LinkedIn</a></li>
        <li><a href={href('GitHub')} target="_blank" rel="noreferrer">GitHub</a></li>
        <li><a href={href('Resume')} target="_blank" rel="noreferrer">Résumé</a></li>
      </ul>
      </div>

      <div className={s.tell} data-on={phase !== 'write' || undefined} role="status">
        {phase === 'carry' && <><h3>Off it goes.</h3><p>You can grab it, if you want to make their day harder.</p></>}
        {phase === 'home' && (
          <>
            <h3>Got it.</h3>
            <p>Your email app should open now, with the letter written. You press send.</p>
            <p className={s.after}>
              <a href={mail}>Open the email</a>
              <button type="button" onClick={again}>Write another</button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
