import { useState } from 'react';
import type { Block } from '../boards/projects';
import { Slot } from '../boards/Slot';
import s from './project.module.css';

/** One chapter of the full version. `data-block` is what the index scrolls to. */
export function BlockView({ block: b }: { block: Block }) {
  switch (b.kind) {
    case 'text':
      return (
        <>
          <section className={s.block} data-block>
            <h2>{b.title}</h2>
            <p>{b.text}</p>
            <Slot what={b.slot} className={s.gap} />
          </section>
          {b.aside && <p className={s.aside}>{b.aside}</p>}
        </>
      );
    case 'duo':
      return (
        <section className={s.wide} data-block>
          <h2>{b.title}</h2>
          <p>{b.text}</p>
          <div className={s.duo}><Slot what={b.slots[0]} tall /><Slot what={b.slots[1]} tall /></div>
        </section>
      );
    case 'shot':
      return (
        <section className={s.wide} data-block>
          <h2>{b.title}</h2>
          <Slot what={b.slot} tall className={s.gap} />
        </section>
      );
    case 'nums':
      return (
        <section className={s.wide} data-block>
          <h2>{b.title}</h2>
          <dl className={s.nums}>{b.nums.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </section>
      );
    case 'models':
      return (
        <section className={s.block} data-block>
          <h2>{b.title}</h2>
          <p>{b.text}</p>
          <Models />
        </section>
      );
  }
}

// Lumen keeps a list of models. The first one that is up answers.
const MODELS = ['First model', 'Second model', 'Third model'];
function Models() {
  const [down, setDown] = useState<boolean[]>([false, false, false]);
  const answering = down.indexOf(false);
  return (
    <div className={s.models}>
      {MODELS.map((m, i) => (
        <button key={m} type="button" aria-pressed={down[i]} data-use={i === answering || undefined} data-off={down[i] || undefined}
          onClick={() => setDown(d => d.map((v, k) => (k === i ? !v : v)))}>
          {m}<span>{down[i] ? 'down' : i === answering ? 'answers' : 'waiting'}</span>
        </button>
      ))}
      <p role="status">{answering < 0 ? 'All three are down, so nobody answers.' : ''}</p>
    </div>
  );
}
