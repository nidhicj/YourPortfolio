import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { MARK, RUN } from '../../boards/Proofs';
import s from './exhibits.module.css';

// Research Agent: one recorded run in three steps. The same cards are first
// the sources it found, then the ones it kept, then the claims with a verdict.
const VERDICTS = [
  ...Array<'matched'>(RUN.matched).fill('matched'),
  ...Array<'partial'>(RUN.partial).fill('partial'),
  ...Array<'unchecked'>(RUN.unchecked).fill('unchecked'),
];
const KEPT = [1, 4, 6, 9, 11]; // which of the found cards stay; any five would do
const STEPS = [
  { label: `${RUN.found} sources found`, note: 'Searched the web, arXiv, Hugging Face and GitHub.' },
  { label: `${RUN.kept} kept`, note: 'Weak and repeated sources are dropped before any AI budget is spent.' },
  { label: `${VERDICTS.length} claims`, note: `${RUN.matched} backed by a real quote, ${RUN.partial} partly, ${RUN.unchecked} not checked.` },
];

export function Run() {
  const field = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [auto, setAuto] = useState(true); // plays through once, until a step is pressed

  useEffect(() => {
    const el = field.current!;
    const resize = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    resize.observe(el);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || step >= STEPS.length - 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(() => setStep(k => k + 1), 1900);
    return () => window.clearTimeout(timer);
  }, [auto, step]);

  const { w, h } = size;
  const ch = Math.min(h * 0.42, 104);
  const cw = ch * 0.72;

  function card(i: number): CSSProperties {
    let x: number, y: number, turn = 0, alpha = 1;
    if (step === 0) { // scattered in two loose rows
      alpha = i < RUN.found ? 1 : 0;
      x = (w - cw) * (i % 7) / 6.2;
      y = (h - ch) * (i < 7 ? 0.12 : 0.88);
      turn = (i * 37 % 13) - 6;
    } else if (step === 1) { // five in a row, the rest dropped
      const q = KEPT.indexOf(i);
      if (q < 0) { alpha = i < RUN.found ? 0.25 : 0; x = (w - cw) * (i % 7) / 6.2; y = h * 1.02; turn = (i * 53 % 50) - 25; }
      else { x = w / 2 - cw / 2 + (q - 2) * cw * 1.22; y = (h - ch) * 0.35; }
    } else { // fourteen claims in a grid
      x = w / 2 - cw / 2 + (i % 7 - 3) * cw * 1.14;
      y = h / 2 + (i < 7 ? -ch * 1.06 : ch * 0.06);
    }
    return { '--i': i, '--x': `${x}px`, '--y': `${y}px`, '--r': `${turn}deg`, '--a': alpha } as CSSProperties;
  }

  return (
    <div className={s.run}>
      <div className={s.steps}>
        {STEPS.map((x, i) => <button key={x.label} type="button" aria-pressed={i === step} onClick={() => { setAuto(false); setStep(i); }}>{x.label}</button>)}
      </div>
      <div ref={field} className={s.field} style={{ '--cw': `${cw}px`, '--ch': `${ch}px` } as CSSProperties} aria-hidden>
        {w > 0 && VERDICTS.map((v, i) => (
          <div key={i} className={s.card} style={card(i)} data-verdict={step === 2 ? v : undefined}>
            <svg viewBox="0 0 24 24"><path d={MARK[v]} /></svg>
          </div>
        ))}
      </div>
      <p role="status">{STEPS[step].note}</p>
    </div>
  );
}
