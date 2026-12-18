'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { ARTICLES } from './articles';
import { project, projectHref } from './projects';
import s from './posts.module.css';

export function Blog() {
  const [id, setId] = useState(ARTICLES[0].id);
  const sheet = useRef<HTMLElement>(null);
  const article = ARTICLES.find(a => a.id === id)!;

  function read(next: string) {
    setId(next);
    const scroller = sheet.current!.closest<HTMLElement>('[data-scroller]')!;
    // Beside the list, start the new article at its top. Below it (phones), go to the article.
    const stacked = getComputedStyle(sheet.current!.parentElement!).gridTemplateColumns.split(' ').length === 1;
    const top = stacked ? scroller.scrollTop + sheet.current!.getBoundingClientRect().top - 24 : 0;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scroller.scrollTo({ top, behavior: stacked && !still ? 'smooth' : 'auto' });
  }

  return (
    <div className={s.blog}>
      <div className={s.list}>
        <h2>Blog</h2>
        <p>These are sample articles that show the layout. Nothing is published yet.</p>
        <ul>
          {ARTICLES.map(a => (
            <li key={a.id}>
              <button type="button" aria-current={a.id === id || undefined} onClick={() => read(a.id)}>
                <span>{a.title}</span>
                {a.sample && <small>Sample</small>}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* The key makes React build a new sheet per article, which replays its entrance */}
      <article key={id} ref={sheet} className={s.sheet} aria-live="polite">
        {article.sample && <p className={s.sample}>Sample article</p>}
        <h3>{article.title}</h3>
        <p className={s.summary}>{article.summary}</p>
        {article.cover}
        <div className={s.body}>{article.body}</div>
        <Link className={s.about} href={projectHref(article.about)}>See the project: {project(article.about).name}</Link>
      </article>
    </div>
  );
}
