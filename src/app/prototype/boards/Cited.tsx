'use client';

import { Fragment, useId, useState, type KeyboardEvent } from 'react';
import type { Source } from './sources';
import s from './boards.module.css';

interface CitedProps {
  lead?: string;
  text: (string | number)[];          // a number is a citation
  sources: Record<number, Source>;
  startOpen?: number;
}

// A passage with numbered sources. Pressing a number opens the line that backs
// the claim directly under it. It stays in the page flow rather than floating,
// because boards clip their edges and a floating card would drift in a drag.
export function Cited({ lead, text, sources, startOpen }: CitedProps) {
  // By position, not number: one passage can cite the same source twice.
  const [open, setOpen] = useState<number | null>(() => {
    const at = startOpen === undefined ? -1 : text.indexOf(startOpen);
    return at < 0 ? null : at;
  });
  const id = useId();
  const n = open === null ? null : (text[open] as number);

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') setOpen(null);
  }

  return (
    <div className={s.cited} onKeyDown={onKeyDown}>
      <p>
        {lead && <strong>{lead}. </strong>}
        {text.map((part, i) => {
          if (typeof part === 'number') return null; // drawn with the words before it
          // Keep a claim's last word, its numbers and the full stop on one line.
          const cites: number[] = [];
          for (let j = i + 1; typeof text[j] === 'number'; j++) cites.push(j);
          const body = i > 0 ? part.replace(/^[.,]/, '') : part;
          if (!cites.length) return <Fragment key={i}>{body}</Fragment>;
          const cut = body.lastIndexOf(' ') + 1;
          const after = text[cites[cites.length - 1] + 1];
          return (
            <Fragment key={i}>
              {body.slice(0, cut)}
              <span className={s.keep}>
                {body.slice(cut)}
                {cites.map(j => (
                  <button
                    key={j}
                    type="button"
                    className={s.cite}
                    aria-label={`Source ${text[j]}`}
                    aria-expanded={open === j}
                    aria-controls={id}
                    onClick={() => setOpen(open === j ? null : j)}
                  >
                    {text[j]}
                  </button>
                ))}
                {typeof after === 'string' && after.match(/^[.,]/)?.[0]}
              </span>
            </Fragment>
          );
        })}
      </p>
      <div id={id} role="status">
        {n !== null && <SourceLine n={n} source={sources[n]} />}
      </div>
    </div>
  );
}

function SourceLine({ n, source }: { n: number; source: Source }) {
  const { from, quote, link } = source;
  return (
    <div className={s.source}>
      <span className={s.sourceNumber} aria-hidden>{n}</span>
      <div>
        {quote
          ? <blockquote>{quote.map((q, i) => typeof q === 'string' ? q : <mark key={i}>{q.mark}</mark>)}</blockquote>
          : <p>The recording shows that this passage was cited, but not its wording</p>}
        <p className={s.from}>
          <span>{from}</span>
          {link && <a href={link.href} target="_blank" rel="noreferrer">{link.label}</a>}
        </p>
      </div>
    </div>
  );
}
