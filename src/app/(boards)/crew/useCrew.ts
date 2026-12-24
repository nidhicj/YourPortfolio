import { useEffect, useRef, type RefObject } from 'react';
import { Crew, type Form, type Place } from './Crew';

/**
 * Puts a crew on a canvas: as a portrait, in ranks (`true`, or 'ranks'), or in a row ('row'). It draws only while its board is the open one: the
 * rail marks covered boards `inert`, and so does the stage while a project page
 * is open, so those two attributes are the signal.
 */
export function useCrew(canvas: RefObject<HTMLCanvasElement | null>, place: (w: number, h: number) => Place, form: Form | boolean = false) {
  const crew = useRef<Crew | null>(null);

  useEffect(() => {
    const el = canvas.current!;
    const c = crew.current = new Crew(el, place, form === true ? 'ranks' : form || 'portrait');
    const covers = [el.closest<HTMLElement>('[data-scroller]'), el.closest<HTMLElement>('[data-rail]')].filter(x => x !== null);
    const sync = () => { if (covers.some(x => x.inert)) c.stop(); else c.start(); };
    const watch = new MutationObserver(sync);
    covers.forEach(x => watch.observe(x, { attributes: true, attributeFilter: ['inert'] }));
    sync();
    return () => { watch.disconnect(); c.destroy(); crew.current = null; };
  }, [canvas, place, form]);

  return crew;
}
