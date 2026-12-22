'use client';

import { useGo } from '../Stage';
import { A_KIND, KIND, parts, pieceHref, type Piece } from './corner';
import { usePieces } from './pieces';
import { Thumper } from './Thumper';
import s from './corner.module.css';
import slot from './slot.module.css';

export function Corner() {
  const go = useGo();
  const pieces = usePieces(); // one per file in content/corner/

  // What a block shows: the picture, the first lines of the writing, or an empty slot
  const face = (p: Piece) => {
    // eslint-disable-next-line @next/next/no-img-element -- the pictures are Nidhi's own files, shown as they are
    if (p.image) return <img className={s.picture} src={p.image} alt={p.alt ?? ''} loading="lazy" />;
    if (p.kind === 'writing' && p.body) return <span className={s.lines}>{parts(p.body).map(x => (x.is === 'img' ? '' : x.text)).filter(Boolean).join('\n\n')}</span>;
    return <span className={`${slot.slot} ${s.empty}`}>Empty slot: {p.kind === 'artwork' ? 'an' : 'a'} {A_KIND[p.kind]}</span>;
  };

  return (
    <div className={s.corner}>
      {/* The thumper and the sand it shakes lie behind everything else on the board */}
      <Thumper />
      <div className={s.head}>
        <h2>Corner</h2>
        {/* PLACEHOLDER line by Claude, for Nidhi to replace with her own */}
        <p>Things I make when I am not building agents: drawings, photographs and writing.</p>
      </div>
      <div className={s.grid}>
        {pieces.map(p => (
          <button key={p.id} type="button" className={s.block} data-size={p.size} onClick={e => go(pieceHref(p.id), e.currentTarget)}>
            {face(p)}
            <span className={s.label}>{KIND[p.kind]}{p.title && <b>{p.title}</b>}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
