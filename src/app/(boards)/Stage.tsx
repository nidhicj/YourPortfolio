'use client';

import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import s from './rail.module.css';
import { ThemeToggle } from './ThemeToggle';

type Go = (href: string, from?: HTMLElement | null) => void;
const GoContext = createContext<Go>(() => {});
/** Go to an address. Given the element that was pressed, it grows into the page's working piece. */
export const useGo = () => useContext(GoContext);

/**
 * The rail stays mounted under every address, so coming back from a project
 * finds the boards where they were left. While a project page is open the rail
 * is inert, and the arrow keys stop moving its boards.
 */
export function Stage({ rail, children }: { rail: ReactNode; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const covered = pathname.startsWith('/work/') || pathname.startsWith('/corner/');

  // A view transition waits on this until the new address is on the page
  const arrived = useRef<(() => void) | null>(null);
  useLayoutEffect(() => { arrived.current?.(); arrived.current = null; }, [pathname]);

  useEffect(() => {
    if (!covered) return;
    // The rail listens on the window. Stopping here lets a control on the
    // project page use the arrow keys first.
    const keep = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') e.stopPropagation(); };
    document.addEventListener('keydown', keep);
    return () => document.removeEventListener('keydown', keep);
  }, [covered]);

  const go = useCallback<Go>((href, from) => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!from || !document.startViewTransition || still) { router.push(href); return; }
    from.style.viewTransitionName = 'exhibit';
    document.startViewTransition(() => new Promise<void>(resolve => {
      from.style.viewTransitionName = ''; // the page's working piece carries the name from here on
      arrived.current = resolve;
      window.setTimeout(resolve, 1500); // never hold the page for a slow load
      router.push(href);
    }));
  }, [router]);

  return (
    <GoContext.Provider value={go}>
      <div className={s.stage} data-covered={covered || undefined}>
        <div data-rail inert={covered}>{rail}</div>
        {children}
        <ThemeToggle />
      </div>
    </GoContext.Provider>
  );
}
