import type { CSSProperties, ReactNode } from 'react';
import s from './artifacts.module.css';

// Pieces of evidence that sit beside the claims. Colour always means the same:
// gold has passed, bronze is partial or left out, the quiet one is still working.
export type Tone = 'working' | 'passed' | 'partial';
export const tone = (t: Tone) => ({ '--tone': `var(--${t})` }) as CSSProperties;

export function Status({ tone: t, children }: { tone: Tone; children: ReactNode }) {
  return <span className={s.status} style={tone(t)}>{children}</span>;
}

export function Flow({ label, steps }: { label: string; steps: { tone: Tone; text: string }[] }) {
  return (
    <ol className={s.flow} aria-label={label}>
      {steps.map(x => <li key={x.text} style={tone(x.tone)}>{x.text}</li>)}
    </ol>
  );
}
