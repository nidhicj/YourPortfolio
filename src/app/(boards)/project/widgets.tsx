import { useState } from 'react';
import s from './project.module.css';

// The parts of a section that are more than words. A project.md asks for one by name
// (`widget: models`); work/registry.tsx holds the names.

// Lumen keeps a list of models. The first one that is up answers.
const MODELS = ['First model', 'Second model', 'Third model'];
export function Models() {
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
