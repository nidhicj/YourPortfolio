import { useState, type PointerEvent } from 'react';
import s from './exhibits.module.css';

// Check-in Agent: a day with 96 chances to run. Move through it, and ask what
// happens when something goes wrong.
const SLOTS = 96;
const EVENTS = [
  { id: 'retired', ask: 'a model is retired', answer: 'Its AI model was retired. It moved to a backup and told me.' },
  { id: 'down', ask: 'the AI is down', answer: 'The AI is down. The person still gets a confirmation.' },
  { id: 'late', ask: 'a reply is late', answer: 'A reply turned up days late. It went under the day it answers.' },
];
const clock = (n: number) => `${String(Math.floor(n / 4)).padStart(2, '0')}:${String(n % 4 * 15).padStart(2, '0')}`;

export function Day() {
  const [at, setAt] = useState(37);
  const [event, setEvent] = useState<string | null>(null);
  const go = (n: number) => setAt(Math.max(0, Math.min(SLOTS - 1, n)));

  function move(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    go(Math.floor((e.clientX - r.left) / r.width * SLOTS));
  }

  return (
    <div className={s.day}>
      <div className={s.now}>
        <b>{clock(at)}</b>
        <span>{EVENTS.find(x => x.id === event)?.answer ?? `It wakes, looks for work, and sleeps until ${clock((at + 1) % SLOTS)}.`}</span>
      </div>
      <div
        className={s.ticks}
        role="slider"
        tabIndex={0}
        aria-label="Time of day"
        aria-valuemin={0}
        aria-valuemax={SLOTS - 1}
        aria-valuenow={at}
        aria-valuetext={clock(at)}
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
        onPointerMove={e => { if (e.pointerType === 'mouse' || e.buttons) move(e); }}
        onKeyDown={e => {
          const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (step) { e.preventDefault(); go(at + step); }
        }}
      >
        {Array.from({ length: SLOTS }, (_, i) => <i key={i} data-hour={i % 4 === 0 || undefined} data-past={i < at || undefined} data-now={i === at || undefined} />)}
      </div>
      <div className={s.events}>
        <span>What if</span>
        {EVENTS.map(x => (
          <button key={x.id} type="button" aria-pressed={event === x.id} onClick={() => setEvent(event === x.id ? null : x.id)}>{x.ask}</button>
        ))}
      </div>
    </div>
  );
}
