import { HL, type P2, type Project, type Sample, type Tween } from './kernel';
import type { Mount } from './Hairline';

// The research agent's recorded run as a tray of cards: 13 sources found, 5
// kept, and 14 claims as dots along the front. `value` is the step of the run.
// The card under the pointer stands up and its neighbours lean away. The cards
// and tray follow "Riffle" from the Hairline package.
//
// The Intro uses the same tray as a set of files to open (mountFiles): the card
// you click comes right up, and three dots on the front count the files.
//
// Which five cards stay up is only for the drawing: the run log gives counts,
// so nothing here may claim that a particular source was kept.

const {
  Cam, clamp, facing, fillet, fit, hull, open, poly, proj, rad, ringAt, rrect, run, seg,
  tdone, tset, tval, tween, disposer, mk, place, pointer, register,
} = HL;

const N = 13;
const KEPT = new Set([1, 4, 6, 9, 11]);
const CLAIMS = ['passed', 'passed', 'passed', 'passed', 'passed', 'passed', 'passed', 'partial', 'partial', 'partial', 'partial', 'off', 'off', 'off'];
const READ = ['13 sources found', '5 kept', '5 summaries', '7 of 14 claims passed'];
const CHECK = 3;

const W = 84, H = 54, GAP = 8.6;            // a card, and the space between two
const REST = -12, BACK = -22, FORWARD = 8;  // degrees of lean
const LIFT = 22, SUNK = -38, OPEN_LIFT = 44;
const FILES = 3, FIRST_FILE = 8;            // how many files open, and the card that comes up if none was pointed at
const STAGGER = 32;                         // ms per card, spreading out from the pointer
const X0 = -5, X1 = W + 5, Y0 = -9, Y1 = (N - 1) * GAP + 9, RIM = 20, WALL = 2.4;

const leftToRight = (p: P2[]) => (p[0][0] <= p[p.length - 1][0] ? p : p.slice().reverse());

// Painted in two halves: one before the cards, one after, so the cards sit inside.
function tray(P: Project, front: (s: Sample) => boolean) {
  const outer = rrect(X0, Y0, X1, Y1, 6, 6);
  const inner = rrect(X0 + WALL, Y0 + WALL, X1 - WALL, Y1 - WALL, 6 - WALL, 6);
  const far: [string, string][] = [
    [poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, RIM)))), 'sil'],
    [poly(ringAt(P, inner, RIM)), 'nf'],
    [open(ringAt(P, run(inner, q => !front(q)), 2.5)), 'nf lo'],
  ];
  const lip = leftToRight(ringAt(P, run(inner, front), RIM));
  const top = leftToRight(ringAt(P, run(outer, front), RIM));
  const foot = leftToRight(ringAt(P, run(outer, front), 0));
  const near: [string, string][] = [
    [poly([...lip, top[top.length - 1], ...foot.slice().reverse(), top[0]]), 'fo'],
    [open(top), 'nf lo'],
    [open(lip), 'nf'],
    [open([top[0], ...foot, top[top.length - 1]]), 'nf sil'],
  ];
  return { far, near };
}

// One tray, two jobs. As files, `value` is the open file (0 is none), and its
// fraction is how far the next board has been pulled: 1.5 is file 1, half pulled.
const mountTray = (files: boolean): Mount => ({ stage, svg, read }, value) => {
  const bag = disposer();
  const highest = H + (files ? OPEN_LIFT : LIFT);
  const C = Cam(45, 0.5, files ? 1.95 : 2.05);
  // Fitted with cards lifted, so nothing leaves the frame in any pose.
  fit(C, [[X0, Y0, 0], [X1, Y1, 0], [X1, Y0, 0], [X0, Y1, 0], [X0, Y0, highest], [X1, Y0, highest]], 200, files ? 158 : 152);
  const P = proj(C);
  const paths = tray(P, facing(C));
  const g = mk('g', {}, svg);
  for (const [d, cls] of paths.far) mk('path', { d, class: cls }, g);

  interface Card { face: SVGPathElement; rules: SVGPathElement; lean: Tween; lift: Tween; drawn: string }
  const cards: Card[] = Array.from({ length: N }, () => ({
    face: mk('path', { class: 'sil' }, g),
    rules: mk('path', { class: 'nf lo' }, g),
    lean: tween(REST), lift: tween(0), drawn: '',
  }));

  for (const [d, cls] of paths.near) mk('path', { d, class: cls }, g);
  const count = files ? FILES : CLAIMS.length;
  const dots = Array.from({ length: count }, (_, k) => {
    const el = mk('circle', { r: files ? 3 : 2.3, class: 'dot off' }, g);
    place(el, P(files ? (X0 + X1) / 2 + (k - 1) * 12 : X0 + 9 + (k * (X1 - X0 - 18)) / (count - 1), Y1, RIM / 2));
    return el;
  });

  function draw(card: Card, i: number, lean: number, lift: number) {
    const key = `${lean} ${lift}`;
    if (key === card.drawn) return;
    card.drawn = key;
    const sin = Math.sin(rad(lean)), cos = Math.cos(rad(lean));
    const at = (u: number, v: number) => P(u, i * GAP + v * sin, v * cos + lift);
    const floor = Math.max(0, -lift / cos); // a sinking card stops being drawn at the tray's floor
    card.face.setAttribute('d', poly(fillet([[0, floor], [W, floor], [W, H], [0, H]], [1, 1, 4, 4]).map(([u, v]) => at(u, v))));
    card.rules.setAttribute('d', [11, 18, 25, 32]
      .filter(v => H - v > floor + 2)
      .map((v, k) => seg(at(8, H - v), at(k === 0 ? W * 0.55 : W - 8, H - v))).join(''));
  }

  // Which card is under the pointer. It is tested against strips along the cards'
  // RESTING top edges, never the moving drawing: otherwise a card would lift out
  // from under the pointer, lose the hover, fall back and flicker.
  const top = (i: number) => P(W / 2, i * GAP + H * Math.sin(rad(REST)), H * Math.cos(rad(REST)));
  const [c0, c1, o, ox] = [top(0), top(1), P(0, 0, 0), P(1, 0, 0)];
  const d = [c1[0] - c0[0], c1[1] - c0[1]], e = [ox[0] - o[0], ox[1] - o[1]];
  const det = d[0] * e[1] - d[1] * e[0];
  function hit([x, y]: P2) {
    const qx = x - c0[0], qy = y - c0[1];
    const along = (qx * e[1] - qy * e[0]) / det, across = (d[0] * qy - d[1] * qx) / det;
    if (Math.abs(across) > W / 2 + 8 || along < -1 || along > N + 2) return -1;
    return clamp(Math.round(along), 0, N - 1);
  }

  const loop = register(stage, (_dt, now) => {
    let moving = false;
    cards.forEach((c, i) => {
      draw(c, i, tval(c.lean, now), tval(c.lift, now));
      if (!tdone(c.lean, now) || !tdone(c.lift, now)) moving = true;
    });
    return moving; // false lets the loop sleep until the next wake()
  });
  bag.add(loop.unregister);

  let step = files ? 0 : value;
  let opened = files ? Math.floor(value) : 0;
  let pull = 0;
  let up = FIRST_FILE;   // the card that is out of the tray while a file is open
  let active = -1;
  let from = (N - 1) / 2;
  const restLift = (i: number) => (step === 0 ? 2.5 * Math.sin(i * 0.9) : KEPT.has(i) ? 10 : SUNK);

  function updateFiles() {
    const now = performance.now();
    const out = opened > 0 ? up : -1;
    cards.forEach((c, i) => {
      const delay = Math.abs(i - from) * STAGGER;
      // Cards part around the one that is out, or else around the pointer.
      const centre = out >= 0 ? out : active;
      const riffled = i / N < pull; // pulling Work across tips the cards over one by one
      tset(c.lean, i === centre ? 0 : riffled ? FORWARD : centre < 0 ? REST : i < centre ? BACK : FORWARD, now, delay);
      tset(c.lift, i === out ? OPEN_LIFT : i === active ? LIFT / (out < 0 ? 1 : 2) : restLift(i), now, delay);
      const bright = i === (out >= 0 ? out : active >= 0 ? active : FIRST_FILE);
      c.face.classList.toggle('hi', bright);
      c.rules.classList.toggle('lo', !bright);
      c.rules.classList.toggle('hi', bright && out >= 0);
    });
    dots.forEach((el, k) => el.setAttribute('class', k + 1 === opened ? 'dot' : k + 1 < opened ? 'dot m' : 'dot off'));
    loop.wake();
  }

  function update() {
    if (files) return updateFiles();
    const now = performance.now();
    cards.forEach((c, i) => {
      const delay = Math.abs(i - from) * STAGGER;
      tset(c.lean, active < 0 || i === active ? (i === active ? 0 : REST) : i < active ? BACK : FORWARD, now, delay);
      tset(c.lift, i === active ? LIFT : restLift(i), now, delay);
      const bright = active >= 0 ? i === active : step === 0 ? i === 4 : step < CHECK && KEPT.has(i);
      c.face.classList.toggle('hi', bright);
      c.rules.classList.toggle('lo', !(bright && (active >= 0 || step === 2)));
      c.rules.classList.toggle('hi', bright && (active >= 0 || step === 2));
    });
    dots.forEach((el, k) => el.setAttribute('class', `dot ${step === CHECK ? CLAIMS[k] : 'off'}`));
    read(active < 0 ? READ[step] : `Source ${N - active} of ${N}`);
    loop.wake();
  }

  function pick(next: number) {
    if (next === active) return;
    from = next >= 0 ? next : active;
    active = next;
    update();
  }
  bag.add(pointer(stage, { move: p => pick(hit(p)), leave: () => pick(-1) }));
  bag.add(() => svg.replaceChildren());
  update();

  return {
    set: v => {
      if (files) {
        const next = Math.floor(v);
        if (next !== opened) {
          // The card under the pointer comes up. If the pointer has not moved since
          // the last click, take one further along, so each click shows a new file.
          up = active >= 0 && !(opened > 0 && active === up) ? active : (up + N - 3) % N;
          if (active < 0 && opened === 0) up = FIRST_FILE;
          from = up;
          opened = next;
        }
        pull = v - next;
        update();
      } else if (v !== step) { step = v; from = (N - 1) / 2; update(); }
    },
    destroy: bag.dispose,
  };
};

export const mountSources = mountTray(false);
export const mountFiles = mountTray(true);
