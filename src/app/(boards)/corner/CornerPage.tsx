'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { Slot } from '../boards/Slot';
import { KIND, PIECES, paragraphs, piece, pieceHref, pieceName } from '../boards/corner';
import { BOARD, openBoard } from '../boards/open';
import page from '../project/project.module.css';
import s from './cornerPage.module.css';

// A piece on its own page: the piece, then its caption or back story.
// The page, its head and its foot are the project page's (project.module.css).
export function CornerPage({ id }: { id: string }) {
  const p = piece(id);
  const next = PIECES[(PIECES.findIndex(x => x.id === id) + 1) % PIECES.length];
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    el.current!.focus({ preventScroll: true }); // so the keyboard scrolls this page, not the rail under it
  }, []);

  return (
    <div ref={el} className={page.page} tabIndex={-1}>
      <header className={page.head}>
        <Link href="/" onClick={() => openBoard(BOARD.blog)}>Corner / {pieceName(p)}</Link>
      </header>

      {/* The block that was pressed grows into this */}
      <div className={s.piece}>
        {/* eslint-disable-next-line @next/next/no-img-element -- the pictures are Nidhi's own files, shown as they are */}
        {p.image ? <img src={p.image} alt={p.alt ?? ''} />
          : p.text ? <div className={s.writing}>{paragraphs(p.text).map((x, i) => <p key={i}>{x}</p>)}</div>
          : <Slot what={p.kind === 'writing' ? 'the piece of writing' : p.kind === 'photo' ? 'the photograph' : 'the artwork'} tall className={s.blank} />}
      </div>

      <section className={s.story}>
        <p className={s.kind}>{KIND[p.kind]}</p>
        {p.title ? <h1>{p.title}</h1> : <Slot what="the title" className={s.gap} />}
        {p.story
          ? paragraphs(p.story).map((x, i) => <p key={i}>{x}</p>)
          : <Slot what="the caption or the story behind this piece, in your words" className={s.gap} />}
      </section>

      <footer className={`${page.foot} ${s.foot}`}>
        <Link href={pieceHref(next.id)}>Next: {pieceName(next)}{next.title && <small>{KIND[next.kind]}</small>}</Link>
      </footer>
    </div>
  );
}
