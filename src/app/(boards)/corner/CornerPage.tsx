'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { Slot } from '../boards/Slot';
import { A_KIND, KIND, parts, pieceHref, pieceName, type Piece } from '../boards/corner';
import { BOARD, openBoard } from '../boards/open';
import page from '../project/project.module.css';
import s from './cornerPage.module.css';

// The text of a piece, laid out by the rules in content/corner/_how-to.md
function Text({ body }: { body: string }) {
  return parts(body).map((x, i) =>
    x.is === 'h' ? <h2 key={i}>{x.text}</h2>
      // eslint-disable-next-line @next/next/no-img-element -- the pictures are Nidhi's own files, shown as they are
      : x.is === 'img' ? <img key={i} src={x.src} alt={x.alt} loading="lazy" />
      : <p key={i}>{x.text}</p>);
}

// A piece on its own page: the piece, then its caption or back story.
// The page, its head and its foot are the project page's (project.module.css).
export function CornerPage({ piece: p, next }: { piece: Piece; next: Piece }) {
  const el = useRef<HTMLDivElement>(null);
  const written = p.kind === 'writing';
  const story = written ? p.note ?? '' : p.body;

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
          : written && p.body ? <div className={`${s.writing} ${s.text}`}><Text body={p.body} /></div>
          : <Slot what={`the ${A_KIND[p.kind]}`} tall className={s.blank} />}
      </div>

      <section className={`${s.story} ${s.text}`}>
        <p className={s.kind}>{KIND[p.kind]}</p>
        {p.title ? <h1>{p.title}</h1> : <Slot what="the title" className={s.gap} />}
        {story ? <Text body={story} />
          : <Slot what={written ? 'a note about this piece, in your words' : 'the caption or the story behind this piece, in your words'} className={s.gap} />}
      </section>

      {next.id !== p.id && (
        <footer className={`${page.foot} ${s.foot}`}>
          <Link href={pieceHref(next.id)}>Next: {pieceName(next)}{next.title && <small>{KIND[next.kind]}</small>}</Link>
        </footer>
      )}
    </div>
  );
}
