'use client';

import { useEffect, useId, useRef, type CSSProperties } from 'react';
import { HL } from './kernel';
import s from './figures.module.css';

// What a figure gets from the page, and what it hands back.
export interface Host { stage: HTMLElement; svg: SVGSVGElement; read: (text: string) => void }
export type Mount = (host: Host, value: number) => { set: (value: number) => void; destroy: () => void };

interface HairlineProps {
  label: string;       // what the drawing shows, for screen readers
  mount: Mount;        // keep this a module-level function, so it never remounts
  value?: number;      // the one number the page can change from outside
  onPull?: (pull: number) => void; // how far the next board has come across, 0 to 1
}

// React owns the box, the figure owns everything inside the <svg>. The figure
// redraws up to 60 times a second, so it writes to the DOM directly: going
// through React state would re-render the board on every frame.
export function Hairline({ label, mount, value = 0, onPull }: HairlineProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const readRef = useRef<HTMLParagraphElement>(null);
  const figure = useRef<ReturnType<Mount> | null>(null);
  const latest = useRef({ value, onPull });
  const fill = `plate${useId().replace(/[^\w-]/g, '')}`; // url(#…) needs a plain id

  useEffect(() => {
    HL.inject(document);
    figure.current = mount({
      stage: stageRef.current!,
      svg: svgRef.current!,
      read: text => { if (readRef.current) readRef.current.textContent = text; },
    }, latest.current.value);
    return () => { figure.current?.destroy(); figure.current = null; };
  }, [mount]);

  useEffect(() => { figure.current?.set(value); }, [value]);
  useEffect(() => { latest.current = { value, onPull }; }, [value, onPull]);

  // BoardRail already writes --pull on [data-scene] as a board is dragged.
  // Watching that attribute leaves the approved drag code untouched.
  const followsPull = onPull !== undefined;
  useEffect(() => {
    if (!followsPull) return;
    const stage = stageRef.current!;
    const watcher = new MutationObserver(() => {
      latest.current.onPull?.(Number(stage.style.getPropertyValue('--pull')) || 0);
    });
    watcher.observe(stage, { attributes: true, attributeFilter: ['style'] });
    return () => watcher.disconnect();
  }, [followsPull]);

  return (
    <div className={s.figure} style={{ '--hairline-plate': `url(#${fill})` } as CSSProperties}>
      {/* Measured on the whole drawing, not per shape, so light falls across all the
          cards at once and a card brightens as it rises. Its own <svg>, because a
          figure empties the other one when it is destroyed. */}
      <svg className={s.defs} aria-hidden>
        <linearGradient id={fill} gradientUnits="userSpaceOnUse" x1="200" y1="30" x2="200" y2="290"><stop offset="0" /><stop offset="1" /></linearGradient>
      </svg>
      <div ref={stageRef} data-hairline="" data-scene={followsPull ? '' : undefined} role="img" aria-label={label}>
        <svg ref={svgRef} viewBox="0 0 400 320" aria-hidden />
      </div>
      <p ref={readRef} className={s.read} aria-hidden />
    </div>
  );
}
