'use client';

import { useCallback, useState } from 'react';
import { Hairline, type Mount } from '../figures/Hairline';
import { mountNotebook } from '../figures/notebook';
import { mountTypewriter } from '../figures/typewriter';
import s from './blog.module.css';

type Idea = 'notebook' | 'typewriter';
const IDEAS: Record<Idea, { name: string; mount: Mount; label: string }> = {
  notebook:   { name: 'Notebook',   mount: mountNotebook,   label: 'Line drawing of an open notebook. Its pages turn as the pointer crosses it.' },
  typewriter: { name: 'Typewriter', mount: mountTypewriter, label: 'Line drawing of a typewriter. Its carriage, paper and keys follow the pointer.' },
};

export function Blog() {
  const [idea, setIdea] = useState<Idea>('notebook');
  const [pulled, setPulled] = useState(0);
  const { mount, label } = IDEAS[idea];

  // Pulling Contact across turns the pages. Rounded, so React renders 20 times and not every frame.
  const onPull = useCallback((pull: number) => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPulled(still ? 0 : Math.min(1, Math.max(0, Math.round(((pull - 0.05) / 0.4) * 20) / 20)));
  }, []);

  return (
    <div className={s.blog}>
      <div>
        <h2>Blog</h2>
        <p className={s.empty}>No posts yet.</p>
        {/* PROTOTYPE: for comparing the two drawings. Remove once one is chosen. */}
        <fieldset className={s.toggle}>
          <legend>Drawing</legend>
          {(Object.keys(IDEAS) as Idea[]).map(id => (
            <button key={id} type="button" aria-pressed={id === idea} onClick={() => setIdea(id)}>{IDEAS[id].name}</button>
          ))}
        </fieldset>
      </div>
      {/* One Hairline for both, not one each: BoardRail finds the drawing once, when
          the page loads, so its element has to stay the same. */}
      <div className={s.drawing}><Hairline label={label} mount={mount} value={pulled} onPull={onPull} /></div>
    </div>
  );
}
