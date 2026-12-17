'use client';

import { useState } from 'react';
import { Status, tone, type Tone } from '../boards/artifacts';
import { Hairline } from './Hairline';
import { mountSources } from './sources';
import s from './run.module.css';

// ─── The research agent's recorded run, 2026-12-10 ───────────────────────────
// Every figure is from "Live acceptance run" in its docs/v2-task-report.md.
const PASSED = 7;
const PARTIAL = 4;
const UNCHECKED = 3; // no free model was available for one call
const RUN: { tone: Tone; step: string; result: string }[] = [
  { tone: 'working', step: 'Search', result: '13 sources found' },
  { tone: 'working', step: 'Score', result: '5 relevant enough to keep' },
  { tone: 'working', step: 'Summarise', result: '5 summaries' },
  { tone: 'passed', step: 'Check', result: `${PASSED} claims passed, ${PARTIAL} partial, ${UNCHECKED} not checked` },
];

// The log drives the drawing: pointing at a step previews it, pressing keeps it.
export function ResearchRun() {
  const [kept, setKept] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const step = preview ?? kept;

  return (
    <div className={s.run}>
      <Hairline
        label="Line drawing of a tray holding 13 cards, one for each source the agent found. Five stay standing, and 14 dots along the front show the checked claims."
        mount={mountSources}
        value={step}
      />
      <figure className={s.log}>
        <figcaption><strong>Research agent</strong><span>Recorded run, 10 December 2026</span></figcaption>
        <ol onPointerLeave={() => setPreview(null)}>
          {RUN.map((r, i) => (
            <li key={r.step}>
              <button
                type="button"
                aria-pressed={kept === i}
                data-on={step === i || undefined}
                onPointerEnter={e => { if (e.pointerType === 'mouse') setPreview(i); }}
                onClick={() => setKept(i)}
              >
                <Status tone={r.tone}>{r.step}</Status>
                <span>
                  {i === RUN.length - 1 && (
                    <span className={s.claims} aria-hidden>
                      {Array.from({ length: PASSED + PARTIAL + UNCHECKED }, (_, k) => (
                        <i key={k} style={k < PASSED ? tone('passed') : k < PASSED + PARTIAL ? tone('partial') : undefined} />
                      ))}
                    </span>
                  )}
                  {r.result}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </figure>
    </div>
  );
}
