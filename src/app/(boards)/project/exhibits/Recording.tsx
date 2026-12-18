import { useRef, useState } from 'react';
import s from './exhibits.module.css';

// AutoDoc: the whole recording. The steps light up as it reaches them, and
// pressing one jumps there.
const STEPS = [
  { at: 2.5, name: 'Press record' },
  { at: 6, name: 'Do the task' },
  { at: 43, name: 'Read the guide' },
  { at: 55, name: 'Save it as a PDF' },
];

export function Recording() {
  const video = useRef<HTMLVideoElement>(null);
  const [now, setNow] = useState(-1);

  function play(at: number) {
    const el = video.current!;
    el.currentTime = at;
    el.play().catch(() => {});
  }

  return (
    <div className={s.rec}>
      <video
        ref={video}
        src="/prototype/autodoc-clip.mp4"
        poster="/prototype/autodoc-cut.webp"
        muted playsInline controls preload="metadata"
        aria-label="The whole recording: a task in Jira is recorded, then shown as a step-by-step guide and saved as a PDF"
        onTimeUpdate={e => {
          const t = e.currentTarget.currentTime;
          setNow(STEPS.findLastIndex(c => t >= c.at - 0.05));
        }}
      />
      <ol>
        {STEPS.map((c, i) => (
          <li key={c.at}>
            <button type="button" data-done={i <= now || undefined} aria-current={i === now ? 'step' : undefined} onClick={() => play(c.at)}>
              <i>{i + 1}</i>{c.name}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
