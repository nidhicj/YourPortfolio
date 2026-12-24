'use client';

// PROTOTYPE: the drag feel is approved.
//
// The model: every board has an "openness" from 0 (waiting on the right) to 1
// (pulled across). Drag, wheel, swipe, click and keyboard all just change those
// numbers, and render() turns them into positions. One model, many inputs, so
// the inputs can interrupt each other without fighting.

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import gsap from 'gsap';
import { labelFor, type BoardId } from './labels';
import { Blog } from './boards/Blog';
import { Contact } from './boards/Contact';
import { Intro } from './boards/Intro';
import { Work } from './boards/Work';
import s from './rail.module.css';

// ─── Feel: change these first ────────────────────────────────────────────────
const FEEL = {
  commitAt:    0.3,   // fraction of the drag after which letting go finishes the move
  flick:       0.45,  // px/ms: a quick flick commits even on a short drag
  wheelPull:   360,   // px of extra scrolling past the end before the board comes over
  wheelPeek:   0.16,  // how far the board creeps out while you build up to that
  travelTime:  1.05,  // seconds for a full slide
  parallax:    70,    // px the covered board drifts, which gives the stack depth
  autoDelay:   3.5,   // seconds before "pulls itself" mode acts
  endPause:    2000,  // ms of non-stop scrolling at the end that still counts as the old gesture
  idleNudge:   2.6,   // seconds before a board with nothing to scroll hints
} as const;

const BOARDS: BoardId[] = ['intro', 'work', 'blog', 'contact'];
const LAST = BOARDS.length - 1;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

type Drag = {
  id: number;
  board: number | null; // which board is held; null until a swipe picks a direction
  startX: number;
  startY: number;
  from: number;         // openness when grabbed
  moving: boolean;
  last: number;         // where the pointer last was, along the way the boards move
  lastT: number;
  velocity: number;     // px/ms, negative = leftwards (upwards on a phone)
};

// On a phone the rail is turned a quarter (rail.module.css): bars lie flat and boards come up from below.
const PHONE = '(max-width: 640px)';

export default function BoardRail() {
  const railRef = useRef<HTMLDivElement>(null);
  const boardRefs = useRef<(HTMLElement | null)[]>([]);
  const goRef = useRef<(to: number) => void>(() => {});
  const autoRef = useRef(false);

  const [active, setActive] = useState(0);
  const [hint, setHint] = useState(false);
  const [auto, setAuto] = useState(false);
  const [tall, setTall] = useState(false); // the phone layout, for the hint's wording

  useEffect(() => {
    const rail = railRef.current!;
    const boards = boardRefs.current.map(el => el!);
    const scrollers = boards.map(b => b.querySelector<HTMLElement>('[data-scroller]')!);
    const inners = boards.map(b => b.querySelector<HTMLElement>('[data-inner]')!);
    const shades = boards.map(b => b.querySelector<HTMLElement>('[data-shade]')!);
    const scenes = boards.map(b => b.querySelector<SVGElement>('[data-scene]'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const phone = window.matchMedia(PHONE);

    // GSAP tweens plain objects, so openness lives outside React. Putting it in
    // state would re-render the whole tree on every frame of a drag.
    const open = BOARDS.map((_, i) => ({ v: i === 0 ? 1 : 0 }));
    let current = 0;
    let spine = 0;
    let travel = 1;
    let upright = false; // the phone layout: boards move up and down
    let room = 1;        // the rail's height

    // How far board i slides. Sideways, every board goes the same distance. On a phone a board
    // comes up from its place in the stack of bars to the top, so each has its own.
    const reach = (i: number) => (upright ? Math.max(1, room - (BOARDS.length - i) * spine) : travel);

    // ── Positions ──
    function render() {
      boards.forEach((el, i) => {
        const covered = i < LAST ? open[i + 1].v : 0;
        if (upright) {
          el.style.transform = `translate3d(0,${i === 0 ? 0 : (1 - open[i].v) * reach(i)}px,0)`;
          inners[i].style.transform = reduced.matches ? '' : `translate3d(0,${-covered * FEEL.parallax}px,0)`;
        } else {
          const parked = i * spine;
          const x = i === 0 ? 0 : parked + (1 - open[i].v) * travel;
          el.style.transform = `translate3d(${x}px,0,0)`;
          inners[i].style.transform = reduced.matches ? '' : `translate3d(${-covered * FEEL.parallax}px,0,0)`;
        }
        shades[i].style.opacity = String(covered * 0.5);
        scenes[i]?.style.setProperty('--pull', covered.toFixed(4)); // drawings react to the pull
      });
    }

    function measure() {
      upright = phone.matches;
      setTall(upright);
      room = rail.clientHeight;
      const first = boards[0].querySelector<HTMLElement>('[data-spine]')!;
      spine = upright ? first.offsetHeight : first.offsetWidth;
      // Every board slides the same distance: the rail minus all the spines.
      travel = Math.max(1, rail.clientWidth - BOARDS.length * spine);
      render();
    }

    // ── Timers ──
    let autoCall: gsap.core.Tween | null = null;
    let idleCall: gsap.core.Tween | null = null;
    const cancelTimers = () => { autoCall?.kill(); idleCall?.kill(); };

    // ── Moving between boards ──
    let travelling = false;
    function settle(to: number, speed = 1) {
      gsap.killTweensOf(open);
      travelling = true;
      const distance = Math.max(...open.map((o, i) => Math.abs((i <= to ? 1 : 0) - o.v)));
      // Short remaining distances finish sooner, but never snap.
      const duration = reduced.matches ? 0 : (0.35 + (FEEL.travelTime - 0.35) * distance) / speed;
      gsap.to(open, {
        v: (i: number) => (i <= to ? 1 : 0),
        duration,
        ease: 'power3.out',
        onUpdate: render,
        onComplete: () => { travelling = false; render(); },
      });
    }

    function go(to: number, speed = 1) {
      const next = Math.min(LAST, Math.max(0, to));
      const changed = next !== current;
      current = next;
      cancelTimers();
      setHint(false);
      settle(next, speed);
      if (!changed) return;
      setActive(next);
      resetWheel();
      wheelLocked = true; // ignore leftover trackpad momentum from this gesture
      armIdleNudge();
    }
    goRef.current = go;

    // ── Nudge ──
    function nudge() {
      if (current >= LAST || travelling || drag) return;
      setHint(true);
      if (reduced.matches) return; // the text hint is enough
      const target = open[current + 1];
      gsap.killTweensOf(target);
      gsap.timeline({ onUpdate: render })
        .to(target, { v: 0.05, duration: 0.45, ease: 'power2.out' })
        .to(target, { v: 0, duration: 1, ease: 'elastic.out(1, 0.55)' });
    }

    const hasOverflow = (el: HTMLElement) => el.scrollHeight - el.clientHeight > 4;
    const atEnd = (el: HTMLElement) => el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
    const atTop = (el: HTMLElement) => el.scrollTop <= 1;

    // A board with nothing to scroll has no "end" to reach, so hint after a pause.
    function armIdleNudge() {
      idleCall = gsap.delayedCall(FEEL.idleNudge, () => {
        if (!hasOverflow(scrollers[current])) nudge();
      });
    }

    const wasAtEnd = BOARDS.map(() => false);
    const scrollHandlers = scrollers.map((el, i) => () => {
      if (i !== current) return;
      const end = hasOverflow(el) && atEnd(el);
      if (end && !wasAtEnd[i]) {
        nudge();
        if (autoRef.current && current < LAST && !reduced.matches) {
          autoCall = gsap.delayedCall(FEEL.autoDelay, () => go(current + 1, 0.75));
        }
      } else if (!end && wasAtEnd[i]) {
        autoCall?.kill();
        setHint(false);
      }
      wasAtEnd[i] = end;
    });
    scrollers.forEach((el, i) => el.addEventListener('scroll', scrollHandlers[i], { passive: true }));

    // ── Wheel and trackpad ──
    // A trackpad keeps sending events after the fingers lift. Without the "armed"
    // check, one flick down the Work list would fly straight through to Blog.
    let lastWheel = 0;
    let wheelLocked = false;
    let armed = false;
    let edgeSince = 0;
    let pulled = 0;
    let release: gsap.core.Tween | null = null;

    function resetWheel() {
      armed = false;
      edgeSince = 0;
      pulled = 0;
      release?.kill();
    }

    function onWheel(e: WheelEvent) {
      if (e.ctrlKey) return; // pinch zoom
      const now = performance.now();
      const gap = now - lastWheel;
      lastWheel = now;

      if (drag?.moving) { e.preventDefault(); return; }
      if (wheelLocked) {
        if (travelling || gap < 120) { e.preventDefault(); return; }
        wheelLocked = false;
      }

      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? rail.clientHeight : 1;
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const delta = (sideways ? e.deltaX : e.deltaY) * unit;
      if (!delta) return;
      const scroller = scrollers[current];

      if (!sideways) {
        const atEdge = delta > 0 ? atEnd(scroller) : atTop(scroller);
        if (!atEdge) {
          if (pulled) settle(current);
          resetWheel();
          // Over a spine the browser has nothing to scroll, so pass it along.
          if (!scroller.contains(e.target as Node)) scroller.scrollTop += delta;
          return;
        }
        if (!edgeSince) edgeSince = now;
        if (!armed && gap < 120 && now - edgeSince < FEEL.endPause) { e.preventDefault(); return; }
      }
      armed = true;
      e.preventDefault();

      const dir = delta > 0 ? 1 : -1;
      if (current + dir < 0 || current + dir > LAST) return;
      if (pulled && Math.sign(pulled) !== dir) pulled = 0;
      pulled += delta;
      idleCall?.kill();

      const progress = clamp01(Math.abs(pulled) / FEEL.wheelPull);
      if (progress >= 1) { go(current + dir); return; }

      // Build-up: the board creeps out, so the scroll visibly does something.
      const peek = progress * FEEL.wheelPeek;
      const target = open[dir > 0 ? current + 1 : current];
      gsap.killTweensOf(target);
      gsap.to(target, {
        v: dir > 0 ? peek : 1 - peek,
        duration: reduced.matches ? 0 : 0.25,
        ease: 'power2.out',
        onUpdate: render,
      });
      release?.kill();
      release = gsap.delayedCall(0.3, () => {
        pulled = 0;
        settle(current);
        if (dir > 0) setHint(true);
      });
    }

    // ── Drag and swipe ──
    let drag: Drag | null = null;
    let suppressClick = false;

    function onPointerDown(e: PointerEvent) {
      if (drag || e.button !== 0) return;
      const spineEl = (e.target as Element).closest<HTMLElement>('[data-spine]');
      // A mouse drags by the spine only, so text stays selectable. Touch can
      // swipe from anywhere on a board. Not on a phone: there a finger on the board
      // scrolls it, and the swipe past its end is read when the finger lifts.
      if (!spineEl && (e.pointerType === 'mouse' || upright || !(e.target as Element).closest('[data-scroller]'))) return;
      cancelTimers();
      suppressClick = false;
      const board = spineEl ? Number(spineEl.dataset.spine) : null;
      drag = {
        id: e.pointerId, board, from: board === null ? 0 : open[board].v,
        startX: e.clientX, startY: e.clientY, moving: false,
        last: upright ? e.clientY : e.clientX, lastT: e.timeStamp, velocity: 0,
      };
    }

    function onPointerMove(e: PointerEvent) {
      if (!drag || e.pointerId !== drag.id) return;
      // The way the boards move: across, or up and down on a phone
      const dx = upright ? e.clientY - drag.startY : e.clientX - drag.startX;
      const off = upright ? e.clientX - drag.startX : e.clientY - drag.startY;

      if (!drag.moving) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(off)) return;
        // A swipe left takes hold of the next board; right, the current one.
        if (drag.board === null) drag.board = dx < 0 ? current + 1 : current;
        if (drag.board < 1 || drag.board > LAST) { drag = null; return; }
        drag.from = open[drag.board].v;
        drag.startX = e.clientX; // restart from here, so there is no 6px jump
        drag.startY = e.clientY;
        drag.moving = true;
        suppressClick = true;
        gsap.killTweensOf(open);
        travelling = false;
        resetWheel();
        setHint(false);
        rail.setPointerCapture(e.pointerId);
        rail.dataset.dragging = 'true';
        return;
      }

      const held = drag.board!;
      const value = clamp01(drag.from - dx / reach(held)); // 1:1 with the pointer
      // Boards between the current one and the one you hold travel with it, the
      // way stacked sliding boards would.
      const [lo, hi] = held > current ? [current + 1, held] : [held, current];
      for (let i = lo; i <= hi; i++) open[i].v = value;
      render();

      const dt = Math.max(1, e.timeStamp - drag.lastT);
      const at = upright ? e.clientY : e.clientX;
      drag.velocity = 0.6 * ((at - drag.last) / dt) + 0.4 * drag.velocity;
      drag.last = at;
      drag.lastT = e.timeStamp;
    }

    function onPointerEnd(e: PointerEvent) {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      delete rail.dataset.dragging;
      if (!d.moving) return;

      const held = d.board!;
      const value = open[held].v;
      // Holding still before letting go is a placement, not a flick.
      const v = e.timeStamp - d.lastT > 80 ? 0 : d.velocity;
      const opening = held > current;
      const amount = opening ? value : 1 - value;
      const towards = opening ? -v : v;
      const commit = e.type !== 'pointercancel' && towards > -FEEL.flick
        && (towards > FEEL.flick || amount > FEEL.commitAt);
      const to = commit ? (opening ? held : held - 1) : current;
      go(to, towards > FEEL.flick ? 1.35 : 1);
    }

    function onClick(e: MouseEvent) {
      const spineEl = (e.target as Element).closest<HTMLElement>('[data-spine]');
      if (!spineEl) return;
      // detail === 0 means Enter or Space, which is never the tail of a drag.
      if (suppressClick && e.detail !== 0) { suppressClick = false; return; }
      go(Number(spineEl.dataset.spine));
    }

    // ── Vertical swipe past the end (touch has no wheel events) ──
    let touch: { x: number; y: number; end: boolean; top: boolean } | null = null;
    function onTouchStart(e: TouchEvent) {
      const el = scrollers[current];
      touch = e.touches.length === 1 && el.contains(e.target as Node)
        ? { x: e.touches[0].clientX, y: e.touches[0].clientY, end: atEnd(el), top: atTop(el) }
        : null;
    }
    function onTouchEnd(e: TouchEvent) {
      if (!touch) return;
      const dx = e.changedTouches[0].clientX - touch.x;
      const dy = e.changedTouches[0].clientY - touch.y;
      const { end, top } = touch;
      touch = null;
      if (Math.abs(dy) < 60 || Math.abs(dy) < Math.abs(dx) * 1.5) return;
      if (dy < 0 && end) go(current + 1);
      if (dy > 0 && top) go(current - 1);
    }

    // ── Keyboard ──
    function onKeyDown(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return; // Alt+Left is browser Back
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
      else autoCall?.kill();
    }

    const resize = new ResizeObserver(measure);
    resize.observe(rail);
    phone.addEventListener('change', measure);
    measure();
    armIdleNudge();

    // passive: false, because we call preventDefault once a board is being pulled.
    rail.addEventListener('wheel', onWheel, { passive: false });
    rail.addEventListener('pointerdown', onPointerDown);
    rail.addEventListener('pointermove', onPointerMove);
    rail.addEventListener('pointerup', onPointerEnd);
    rail.addEventListener('pointercancel', onPointerEnd);
    rail.addEventListener('click', onClick);
    rail.addEventListener('touchstart', onTouchStart, { passive: true });
    rail.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelTimers();
      release?.kill();
      gsap.killTweensOf(open);
      resize.disconnect();
      phone.removeEventListener('change', measure);
      scrollers.forEach((el, i) => el.removeEventListener('scroll', scrollHandlers[i]));
      rail.removeEventListener('wheel', onWheel);
      rail.removeEventListener('pointerdown', onPointerDown);
      rail.removeEventListener('pointermove', onPointerMove);
      rail.removeEventListener('pointerup', onPointerEnd);
      rail.removeEventListener('pointercancel', onPointerEnd);
      rail.removeEventListener('click', onClick);
      rail.removeEventListener('touchstart', onTouchStart);
      rail.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  function chooseAuto(value: boolean) {
    autoRef.current = value;
    setAuto(value);
  }

  return (
    <main ref={railRef} className={s.rail} style={{ '--count': BOARDS.length } as CSSProperties}>
      {BOARDS.map((id, i) => (
        <section
          key={id}
          ref={el => { boardRefs.current[i] = el; }}
          className={`${s.board} ${s[id]}`}
          aria-label={labelFor[id]}
          data-next={i === active + 1 || undefined}
          // --i is the board's place in the stack: rail.module.css puts it where it waits before JavaScript runs
          style={{ zIndex: i, '--i': i } as CSSProperties}
        >
          <button type="button" data-spine={i} className={s.spine} aria-current={active === i ? 'true' : undefined}>
            <span className={s.spineLabel}>{labelFor[id]}</span>
            {i > 0 && <span className={s.grip} aria-hidden />}
          </button>
          {/* inert keeps Tab and screen readers out of covered boards */}
          <div data-scroller className={s.scroller} inert={active !== i}>
            <div data-inner className={s.inner}>{CONTENT[id]}</div>
          </div>
          <div data-shade className={s.shade} aria-hidden />
        </section>
      ))}

      <p
        className={s.hint}
        data-show={hint && active < LAST}
        role="status"
        style={{ '--ahead': LAST - active } as CSSProperties}
      >
        {hint && active < LAST ? (tall ? `Pull ${labelFor[BOARDS[active + 1]]} up` : `Drag ${labelFor[BOARDS[active + 1]]} across`) : ''}
      </p>

      <fieldset className={s.modes}>
        <legend>At the end of a board</legend>
        <button type="button" aria-pressed={!auto} onClick={() => chooseAuto(false)}>Keep scrolling to pull</button>
        <button type="button" aria-pressed={auto} onClick={() => chooseAuto(true)}>Pulls itself</button>
      </fieldset>
    </main>
  );
}

// ─── Content ─────────────────────────────────────────────────────────────────
const CONTENT: Record<BoardId, ReactNode> = {
  intro: <Intro />,
  work: <Work />,
  blog: <Blog />,
  contact: <Contact />,
};
