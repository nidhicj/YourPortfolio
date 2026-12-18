import { useState, type CSSProperties } from 'react';
import { Slot } from '../../boards/Slot';
import { lumenAnswer, reportPassages, type AnswerPart } from '../../boards/sources';
import s from './exhibits.module.css';

// Lumen: part of a recorded answer about my own thesis, with its citations
// working. A part is words followed by the passages that back them. Pairing
// them up once lets a press on "3" light every sentence that leans on passage 3.
function pair(text: AnswerPart['text']) {
  const out: { words: string; cites: number[] }[] = [];
  for (const t of text) {
    if (typeof t === 'string') out.push({ words: t, cites: [] });
    else out[out.length - 1].cites.push(t);
  }
  return out;
}
// Two parts of the five are enough to show how it works
const ANSWER = lumenAnswer.filter(p => p.lead === 'The problem' || p.lead === 'The findings').map(p => ({ lead: p.lead, parts: pair(p.text) }));
const PASSAGES = Object.keys(reportPassages).map(Number);

export function Cited() {
  const [source, setSource] = useState(5);
  // The chosen passage comes to the front; the others keep their order behind it
  const order = [source, ...PASSAGES.filter(n => n !== source)];

  return (
    <div className={s.cite}>
      <div className={s.answer}>
        <p className={s.asked}>Explain the thesis in layman terms</p>
        {ANSWER.map(a => (
          <p key={a.lead}>
            <strong>{a.lead}. </strong>
            {a.parts.map((p, j) => {
              // The full stop of one sentence opens the next string, so keep it outside the mark
              const stop = j > 0 ? p.words.match(/^[.,]\s*/)?.[0] ?? '' : '';
              const words = p.words.slice(stop.length);
              return (
                <span key={j}>
                  {stop}
                  {words && (p.cites.includes(source) ? <mark>{words}</mark> : words)}
                  {p.cites.map(n => (
                    <button key={n} type="button" aria-pressed={n === source} aria-label={`Passage ${n}`} onClick={() => setSource(n)}>{n}</button>
                  ))}
                </span>
              );
            })}
          </p>
        ))}
      </div>
      <div className={s.stack}>
        {PASSAGES.map(n => (
          <div key={n} className={s.sheet} style={{ '--o': order.indexOf(n) } as CSSProperties} aria-hidden={n !== source}>
            <strong>Passage {n}</strong>
            <p>From my thesis, Report.pdf</p>
            {/* sources.ts has no wording for these yet, and it must not be filled from memory */}
            <Slot what="the passage, word for word" className={s.gap} />
          </div>
        ))}
      </div>
    </div>
  );
}
