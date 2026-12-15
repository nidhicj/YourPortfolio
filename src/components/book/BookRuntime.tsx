'use client';

import { useEffect, useState } from 'react';

// The only JavaScript the book needs. It does four small things, all with
// IntersectionObserver — the browser tells us when an element enters the viewport, so there
// is no scroll listener running on every frame:
//   1. keeps the running head (the line at the top of a book page) in step with the chapter
//   2. "inks in" a chapter's marginal notes the first time you read down to them
//   3. plays a plate's video only while it is on screen
//   4. honours the old ?goto=<id> links that blog posts use to come back here
export default function BookRuntime({ owner }: { owner: string }) {
  const [head, setHead]   = useState('');
  const [folio, setFolio] = useState('');
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const book = document.querySelector('.book');
    if (!book) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Marks the page as script-enabled. The CSS only fades the notes out when this class is
    // present, so without JavaScript every note is simply visible.
    book.classList.add('js');

    // 4. ?goto=<id> → scroll there, then tidy the URL to a normal #anchor
    const goto = new URLSearchParams(window.location.search).get('goto');
    if (goto && document.getElementById(goto)) {
      document.getElementById(goto)!.scrollIntoView();
      window.history.replaceState(window.history.state, '', `${window.location.pathname}#${goto}`);
    }

    // 1. Running head. rootMargin shrinks the "viewport" to a thin band just above the
    // middle of the screen: whichever section crosses that band is the one being read.
    const sections = Array.from(book.querySelectorAll<HTMLElement>('[data-head]'));
    const headObserver = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        setHead(el.dataset.head ?? '');
        setFolio(el.dataset.folio ?? '');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(s => headObserver.observe(s));

    // The running head stays hidden while the title page is on screen.
    const titlePage = book.querySelector('.title-page');
    const titleObserver = new IntersectionObserver(([e]) => setShown(!e.isIntersecting), { threshold: 0.15 });
    if (titlePage) titleObserver.observe(titlePage);

    // 2. Marginal notes: inked once, then left alone (unobserve) — they do not blink back
    // out when you scroll away.
    const noteObserver = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-read');
        noteObserver.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -25% 0px', threshold: 0.2 });
    book.querySelectorAll('.margin').forEach(m => noteObserver.observe(m));

    // 3. Plates. With reduced motion nothing autoplays; the controls are still there.
    const videoObserver = new IntersectionObserver(entries => {
      entries.forEach(e => {
        const v = e.target as HTMLVideoElement;
        if (e.isIntersecting && !reduceMotion) v.play().catch(() => { /* autoplay refused */ });
        else v.pause();
      });
    }, { threshold: 0.5 });
    book.querySelectorAll('video').forEach(v => videoObserver.observe(v));

    return () => {
      headObserver.disconnect();
      titleObserver.disconnect();
      noteObserver.disconnect();
      videoObserver.disconnect();
      book.classList.remove('js');
    };
  }, []);

  return (
    <div className="running-head" data-shown={shown} aria-hidden={!shown}>
      <a href="#top" tabIndex={shown ? 0 : -1}>{owner}</a>
      <span className="running-head__title">{head}</span>
      <span className="running-head__folio">{folio}</span>
    </div>
  );
}
