import { useEffect, useState, type RefObject } from 'react';

/** True while the board this element sits on is covered. The rail marks covered boards `inert`, and the stage does the same under a project page. */
export function useCovered(ref: RefObject<HTMLElement | null>) {
  const [covered, setCovered] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const covers = [el.closest<HTMLElement>('[data-scroller]'), el.closest<HTMLElement>('[data-rail]')].filter(x => x !== null);
    const sync = () => setCovered(covers.some(x => x.inert));
    const watch = new MutationObserver(sync);
    covers.forEach(x => watch.observe(x, { attributes: true, attributeFilter: ['inert'] }));
    sync();
    return () => watch.disconnect();
  }, [ref]);
  return covered;
}
