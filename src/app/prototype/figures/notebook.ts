import { HL, type P2, type P3 } from './kernel';
import type { Mount } from './Hairline';

// The Blog's notebook: an open book whose pages follow the pointer from right to
// left. One number drives it all, how many pages have been turned, so the pages
// can never cross. `value` (0 to 1) turns a few more as Contact is pulled over.

const { Cam, clamp, disposer, facing, fillet, fit, mk, open, pointer, poly, prism, proj, put, rad, register, rings, run, solid, spring, stepS, ringAt } = HL;

const LEAVES = 11, W = 78, D = 104;        // pages, and the size of one
const THICK = 5, SPREAD = 3.6;             // height of the paper blocks; how many pages are in the air at once
const CURL = 0.62;                         // how far a page's free edge lags behind the fold, in radians
const REST = 4.6, LAST_VIEW = 39;          // pages turned at rest; the angle at which the camera sees a page edge-on
const CUTS = 10;                           // straight pieces in a page's curve
const LINES = [16, 28, 40, 52, 64, 76, 88];

const ease = (t: number) => t * t * (3 - 2 * t);
// Uneven line ends, so a page looks written on. Fixed per page and line.
const lineEnd = (page: number, line: number) => (line === LINES.length - 1 ? 0.42 : 0.72 + 0.2 * Math.abs(Math.sin(page * 2.3 + line * 1.7)));

export const mountNotebook: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.72);
  fit(C, [[-W - 5, -5, -4], [W + 5, D + 5, -4], [W + 5, -5, 0], [-W - 5, D + 5, 0], [0, 0, W + 4], [-20, 0, W]], 200, 166);
  const P = proj(C);
  const front = facing(C);
  const g = mk('g', {}, svg);

  // Cover, then a block of paper on each side of the fold.
  const [cover, coverIn] = rings(-W - 5, -5, W + 5, D + 5, 7, 2);
  put(solid(g), prism(P, front, cover, coverIn, -4, 0));
  for (const [x0, x1] of [[-W, -1], [1, W]]) {
    const [block, blockIn] = rings(x0, 0, x1, D, 3, 1.2);
    put(solid(g), prism(P, front, block, blockIn, 0, THICK));
    mk('path', { d: open(ringAt(P, run(block, front), THICK / 2)), class: 'nf lo' }, g); // the edges of the sheets
  }

  const pages = mk('g', {}, g);
  const leaves = Array.from({ length: LEAVES }, () => {
    const group = mk('g', {}, pages);
    return { group, face: mk('path', { class: 'sil' }, group), lines: mk('path', { class: 'nf lo' }, group) };
  });

  // Wire rings over the fold. They are what makes it a notebook and not a book.
  const wire = Array.from({ length: 9 }, (_, i) => {
    const y = 10 + i * ((D - 20) / 8);
    return open(Array.from({ length: 13 }, (_, k): P2 => {
      const a = rad(-20 + (k * 220) / 12);
      return P(Math.cos(a) * 5, y, THICK + Math.sin(a) * 5);
    }));
  }).join('');
  mk('path', { d: wire, class: 'nf' }, g);

  // A page's curve from the fold to its free edge, in x and z. The free edge
  // lags while the page is up and lies flat at both ends of the turn.
  function curve(angle: number): P2[] {
    const points: P2[] = [[0, 0]];
    const lag = CURL * Math.sin(angle);
    for (let k = 1; k <= CUTS; k++) {
      const a = angle - lag * ((k - 0.5) / CUTS);
      const [x, z] = points[k - 1];
      points.push([x + (Math.cos(a) * W) / CUTS, z + (Math.sin(a) * W) / CUTS]);
    }
    return points;
  }

  let order = '';
  let picked = -1;
  function draw(turned: number) {
    const turns = leaves.map((_, i) => ease(clamp((turned - i - 0.5) / SPREAD + 0.5, 0, 1)));
    const angles = turns.map((t, i) => {
      const flat = (LEAVES - i) * 0.5, over = 180 - i * 0.5; // a hair apart, so lying pages keep their order
      return flat + (over - flat) * t;
    });
    leaves.forEach((leaf, i) => {
      // Of the pages lying flat on one side only the top one is drawn. The outlines
      // of the rest would pile up into a thick white band.
      const buried = (turns[i] === 0 && turns[i - 1] === 0) || (turns[i] === 1 && turns[i + 1] === 1);
      leaf.group.setAttribute('display', buried ? 'none' : 'inline');
      if (buried) return;
      const c = curve(rad(angles[i]));
      const at = (k: number, y: number) => P(c[k][0], y, THICK + c[k][1]);
      const steps = c.map((_, k) => k);
      const outline = [...steps.map(k => at(k, 0)), ...steps.slice().reverse().map(k => at(k, D))];
      leaf.face.setAttribute('d', poly(fillet(outline, outline.map((_, k) => (k === CUTS || k === CUTS + 1 ? 5 : 0)))));
      leaf.lines.setAttribute('d', LINES.map((y, n) => {
        const end = Math.round(lineEnd(i, n) * CUTS);
        return open(steps.slice(1, end + 1).map(k => at(k, y)));
      }).join(''));
    });
    // Seen edge-on at 39 degrees, a page switches from covering the pages to its
    // right to covering those on its left, so the paint order changes there.
    const past = leaves.map((_, i) => i).filter(i => angles[i] > LAST_VIEW);
    const still = leaves.map((_, i) => i).filter(i => angles[i] <= LAST_VIEW).reverse();
    const next = [...past, ...still];
    if (next.join() !== order) {
      order = next.join();
      for (const i of next) pages.append(leaves[i].group);
    }
  }

  const turned = spring(REST);
  let drawn = NaN;
  const loop = register(stage, dt => {
    const moving = stepS(turned, dt);
    if (turned.x !== drawn) draw(drawn = turned.x);
    return moving;
  });
  bag.add(loop.unregister);

  let pull = value;
  let hand: number | null = null;
  const SIDE: P3 = [W, D / 2, 0], OTHER: P3 = [-W, D / 2, 0];
  const right = P(...SIDE)[0], left = P(...OTHER)[0]; // the resting page edges, which never move
  function aim() {
    turned.t = hand ?? REST + pull * (LEAVES - REST);
    const now = clamp(Math.floor(turned.t), 0, LEAVES - 1);
    if (now !== picked) {
      picked = now;
      leaves.forEach((leaf, i) => leaf.face.classList.toggle('hi', i === now));
    }
    read(hand === null ? '' : `Page ${now + 1} of ${LEAVES}`);
    loop.wake();
  }
  bag.add(pointer(stage, {
    move: ([x]) => { hand = clamp((right - x) / (right - left), 0, 1) * LEAVES; aim(); },
    leave: () => { hand = null; aim(); },
  }));
  bag.add(() => svg.replaceChildren());
  draw(turned.x);
  aim();

  return { set: v => { pull = v; aim(); }, destroy: bag.dispose };
};
