// Pictures for the two projects that have no screen recording. Both draw a real
// recorded run or a real behaviour; nothing here is a made-up screen.

import type { CSSProperties } from 'react';
import s from './proofs.module.css';

// From "Live acceptance run, 2026-12-10" in the research agent's docs/v2-task-report.md
export const RUN = { found: 13, kept: 5, matched: 7, partial: 4, unchecked: 3 } as const;

type Verdict = 'matched' | 'partial' | 'unchecked';
const CLAIMS: Verdict[] = [
  ...Array<Verdict>(RUN.matched).fill('matched'),
  ...Array<Verdict>(RUN.partial).fill('partial'),
  ...Array<Verdict>(RUN.unchecked).fill('unchecked'),
];
const VERDICTS: { id: Verdict; text: string }[] = [
  { id: 'matched', text: 'backed by a real quote' },
  { id: 'partial', text: 'only partly backed' },
  { id: 'unchecked', text: 'not checked, no free model' },
];

/** The 14 claims of one run, stamped one after another. */
export function ClaimSheet() {
  return (
    <div className={s.claims}>
      <p className={s.sheetTitle}>14 claims from one recorded run</p>
      <div className={s.grid} aria-hidden>
        {CLAIMS.map((v, i) => (
          <span key={i} className={s.claim} data-verdict={v} style={{ '--i': i } as CSSProperties}>
            <i /><i /><i />
            <svg viewBox="0 0 24 24"><path d={MARK[v]} /></svg>
          </span>
        ))}
      </div>
      <ul className={s.legend}>
        {VERDICTS.map(v => (
          <li key={v.id} data-verdict={v.id}>
            <svg viewBox="0 0 24 24" aria-hidden><path d={MARK[v.id]} /></svg>
            <span><strong>{RUN[v.id]}</strong> {v.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Shape as well as colour, so the verdicts survive without colour vision
export const MARK: Record<Verdict, string> = {
  matched: 'M5 12.5l4.5 4.5L19 7.5',
  partial: 'M5 12h14',
  unchecked: 'M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3M12 18.2v.1',
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

/** A reply that comes in on Thursday and is filed under Monday, where it belongs. */
export function WeekSheet() {
  return (
    <div className={s.week}>
      <p className={s.sheetTitle}>Monday&rsquo;s reply arrives on Thursday</p>
      <div className={s.days} role="img" aria-label="Five days, Monday to Friday. One email goes out each day. Monday's reply arrives on Thursday and is moved back under Monday.">
        {DAYS.map((d, i) => (
          <div key={d} className={s.day} style={{ '--i': i } as CSSProperties}>
            <b>{d}</b>
            <Envelope className={s.sent} />
            {i === 0 ? <Envelope className={s.late} open /> : <Envelope className={s.reply} open />}
          </div>
        ))}
      </div>
      <p className={s.weekNote}>The agent files it under the day it answers.</p>
    </div>
  );
}

function Envelope({ className, open }: { className: string; open?: boolean }) {
  return (
    <svg viewBox="0 0 88 60" className={className} aria-hidden>
      <rect x="1.5" y="1.5" width="85" height="57" rx="4" />
      <path d={open ? 'M2 56l30-26M86 56L56 30M2 5l42 34L86 5' : 'M2 5l42 32L86 5'} />
    </svg>
  );
}
