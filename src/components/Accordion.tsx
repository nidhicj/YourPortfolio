'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { chapters } from '@/data/chapters';
import { createLenis, destroyLenis, panelWidth, ACTIVE_VW, COLLAPSED_VW, DWELL, N_CHAPTERS } from '@/lib/animation';
import { anim } from '@/lib/theme';
import Panel from '@/components/Panel';
import TopBar from '@/components/TopBar';
import type Lenis from '@studio-freight/lenis';

const SCROLL_PER_CHAPTER = anim.scrollPerChapter;

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

export default function Accordion() {
  const panelRefs    = useRef<(HTMLDivElement | null)[]>([]);
  const progressRef  = useRef<HTMLDivElement>(null);
  const lenisRef     = useRef<Lenis | null>(null);
  const chapterStartRef = useRef<number[]>([]);

  const [activeIdx, setActiveIdx]       = useState(0);
  const [topBarChapter, setTopBarChapter] = useState(chapters[0]);

  useEffect(() => {
    const contentEls = panelRefs.current.map(
      el => el?.querySelector<HTMLElement>('.content') ?? null
    );

    // Measure overflow at active panel width — not at collapsed width.
    // All panels are temporarily expanded to ACTIVE_VW so text wrapping reflects
    // the real layout the visitor sees; collapsed width would inflate overflow hugely.
    panelRefs.current.forEach(el => { if (el) el.style.width = `${ACTIVE_VW}vw`; });
    panelRefs.current[0]?.getBoundingClientRect(); // force reflow before measuring
    const overflowAmounts = contentEls.map(el =>
      el ? Math.max(0, el.scrollHeight - el.clientHeight) : 0
    );

    // Each chapter i (except the last) gets:
    //   SCROLL_PER_CHAPTER  → drives the horizontal panel transition
    //   overflowAmounts[i]  → extra budget for the vertical content-reveal phase
    // The last chapter only needs to be reachable, no transition after it.
    const chapterBudget = Array.from({ length: N_CHAPTERS }, (_, i) =>
      i < N_CHAPTERS - 1 ? SCROLL_PER_CHAPTER + overflowAmounts[i] : 0
    );

    // Cumulative scroll position where each chapter's "experience" begins.
    const chapterStart: number[] = [0];
    for (let i = 1; i < N_CHAPTERS; i++) {
      chapterStart.push(chapterStart[i - 1] + chapterBudget[i - 1]);
    }
    chapterStartRef.current = chapterStart;

    const totalScroll = chapterStart[N_CHAPTERS - 1];

    const driver = document.getElementById('scroll-driver');
    if (driver) driver.style.height = `${totalScroll + window.innerHeight}px`;

    // Restore initial widths + content visibility
    panelRefs.current.forEach((el, i) => {
      if (el) gsap.set(el, { width: i === 0 ? `${ACTIVE_VW}vw` : `${COLLAPSED_VW}vw` });
    });
    contentEls.forEach((el, i) => {
      if (el) gsap.set(el, { opacity: i === 0 ? 1 : 0, pointerEvents: i === 0 ? 'auto' : 'none' });
    });

    let lastActiveIdx = 0;

    function onScroll({ scroll }: { scroll: number }) {
      // Find which chapter's scroll window contains the current scroll position.
      let chapter = 0;
      for (let i = N_CHAPTERS - 1; i >= 0; i--) {
        if (scroll >= chapterStart[i]) { chapter = i; break; }
      }
      const clampedChapter = Math.max(0, Math.min(N_CHAPTERS - 1, chapter));

      const localScroll = scroll - chapterStart[clampedChapter];
      const overflow    = overflowAmounts[clampedChapter];
      const dwellPx     = SCROLL_PER_CHAPTER * DWELL; // px at which horizontal transition begins

      // ── Vertical content reveal ─────────────────────────────────────────
      // Phase 1 (0 → dwellPx):          content stays at top
      // Phase 2 (dwellPx → dwellPx+overflow): scrollTop follows localScroll
      // Phase 3 (dwellPx+overflow → end): scrollTop clamped at overflow max
      const currentContent = contentEls[clampedChapter];
      if (currentContent && overflow > 0) {
        let verticalScroll: number;
        if      (localScroll <= dwellPx)             verticalScroll = 0;
        else if (localScroll <= dwellPx + overflow)  verticalScroll = localScroll - dwellPx;
        else                                         verticalScroll = overflow;
        currentContent.scrollTop = verticalScroll;
      }

      // ── Horizontal animation ─────────────────────────────────────────────
      // Collapse the vertical phase so horizontal logic sees a clean 0→SCROLL_PER_CHAPTER range.
      let effectiveLocal: number;
      if      (localScroll <= dwellPx)            effectiveLocal = localScroll;          // normal entry
      else if (localScroll <= dwellPx + overflow) effectiveLocal = dwellPx;              // frozen during content scroll
      else                                        effectiveLocal = localScroll - overflow; // normal exit

      const within = effectiveLocal / SCROLL_PER_CHAPTER;

      let fromIdx = clampedChapter;
      let tNorm   = 0;

      if (within > DWELL && clampedChapter < N_CHAPTERS - 1) {
        const snapProgress = (within - DWELL) / (1 - DWELL);
        tNorm   = easeOutQuart(snapProgress);
        fromIdx = clampedChapter;
      }

      panelRefs.current.forEach((el, i) => {
        if (!el) return;
        gsap.set(el, { width: `${panelWidth(i, fromIdx, tNorm)}vw` });
      });

      const displayIdx = tNorm > 0.5 ? Math.min(fromIdx + 1, N_CHAPTERS - 1) : fromIdx;

      if (displayIdx !== lastActiveIdx) {
        const oldEl = contentEls[lastActiveIdx];
        const newEl = contentEls[displayIdx];
        if (oldEl) gsap.to(oldEl, { opacity: 0, pointerEvents: 'none', duration: anim.contentFadeDuration });
        if (newEl) gsap.to(newEl, { opacity: 1, pointerEvents: 'auto', duration: anim.contentFadeDuration });
        lastActiveIdx = displayIdx;
        setActiveIdx(displayIdx);
        setTopBarChapter(chapters[displayIdx]);
      }

      if (progressRef.current) {
        gsap.set(progressRef.current, { width: `${Math.min(100, (scroll / totalScroll) * 100)}%` });
      }
    }

    const lenis = createLenis();
    lenisRef.current = lenis;
    lenis.on('scroll', onScroll);

    // Jump to a chapter if ?goto=<id> is in the URL
    const gotoId = new URLSearchParams(window.location.search).get('goto');
    if (gotoId) {
      const gotoIdx = chapters.findIndex(c => c.id === gotoId);
      if (gotoIdx >= 0) {
        panelRefs.current.forEach((el, i) => {
          if (el) gsap.set(el, { width: i === gotoIdx ? `${ACTIVE_VW}vw` : `${COLLAPSED_VW}vw` });
        });
        contentEls.forEach((el, i) => {
          if (el) gsap.set(el, { opacity: i === gotoIdx ? 1 : 0, pointerEvents: i === gotoIdx ? 'auto' : 'none' });
        });
        setActiveIdx(gotoIdx);
        setTopBarChapter(chapters[gotoIdx]);
        lenis.scrollTo(chapterStart[gotoIdx], { immediate: true });
        window.history.replaceState({}, '', '/');
      }
    }

    return () => {
      lenis.off('scroll', onScroll);
      if (lenisRef.current) destroyLenis(lenisRef.current);
    };
  }, []);

  return (
    <>
      <div id="scroll-driver" style={{ position: 'absolute', top: 0, left: 0, width: '1px', pointerEvents: 'none' }} />

      <TopBar
        chapterNumber={""}
        chapterName={topBarChapter.name}
        total={N_CHAPTERS}
      />

      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          display: 'flex',
          flexDirection: 'row',
          overflow: 'hidden',
        }}
      >
        {chapters.map((chapter, i) => (
          <div
            key={chapter.id}
            ref={el => { panelRefs.current[i] = el; }}
            style={{ height: '100%', flexShrink: 0, position: 'relative', overflow: 'hidden', willChange: 'width' }}
          >
            <Panel
              chapter={chapter}
              isActive={activeIdx === i}
              onJumpTo={() => lenisRef.current?.scrollTo(chapterStartRef.current[i] ?? i * SCROLL_PER_CHAPTER)}
            />
          </div>
        ))}
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: 0, height: '2px', background: 'rgba(252,163,17,0.12)', width: '100%', zIndex: 200 }}>
        <div ref={progressRef} style={{ height: '100%', background: 'var(--color-amber)', width: '0%' }} />
      </div>
    </>
  );
}
