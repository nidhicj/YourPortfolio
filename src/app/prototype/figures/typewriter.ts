import { HL, type P2, type Spring } from './kernel';
import type { Mount } from './Hairline';

// The Blog's other idea: a typewriter. Left to right types along the line, so
// the carriage slides the other way; higher up feeds more paper. The key nearest
// the pointer goes down. `value` (0 to 1) types on as Contact is pulled over.

const { Cam, clamp, disposer, fillet, fit, hull, mk, open, pointer, poly, proj, rad, register, seg, spring, stepS } = HL;

const W = 112;                                // the body, left to right
const DECK = 40, FRONT = 96;                  // y: end of the flat top, front edge
const TOP = 34, LIP = 12;                     // z: the flat top, and the front edge
const ROLL_Y = 15, ROLL_Z = 41, ROLL_R = 8;   // the roller the paper goes round
const SHEET = 74, TRAVEL = 46;                // paper width; how far the carriage slides
const MARGIN = 9, PITCH = 9, MAX_LINES = 7;   // the typed page
const LINE = [0.95, 0.8, 0.9, 0.62, 0.88, 0.97, 0.74, 0.9];
const COLS = 9, ROWS = 3;

const circle = (n: number) => Array.from({ length: n }, (_, k) => rad((k * 360) / n));

export const mountTypewriter: Mount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.6);
  fit(C, [[0, 0, 0], [W, FRONT, 0], [W + TRAVEL / 2 + 8, 0, 0], [0, FRONT, 0], [-TRAVEL / 2, 0, ROLL_Z + 80], [W, 0, ROLL_Z + 80]], 200, 166);
  const P = proj(C);
  const g = mk('g', {}, svg);

  // ── Body: one side profile, pulled across. Round its corners once, in y and z. ──
  const side = (inset: number) => fillet(
    [[inset, 0], [FRONT - inset, 0], [FRONT - inset, LIP - inset], [DECK - inset * 0.4, TOP - inset], [inset, TOP - inset]],
    [3, 3, 4, 6, 5],
  );
  const profile = side(0);
  mk('path', { d: poly(hull([...profile.map(([y, z]) => P(0, y, z)), ...profile.map(([y, z]) => P(W, y, z))])), class: 'sil' }, g);
  mk('path', { d: poly(side(2).map(([y, z]) => P(W, y, z))), class: 'nf lo' }, g);

  // ── Carriage: everything here is drawn at 0 and slid along x as one group ──
  const carriage = mk('g', {}, g);
  const sheet = mk('path', { class: 'sil' }, carriage);
  const typed = mk('path', { class: 'nf' }, carriage);
  const current = mk('path', { class: 'nf hi' }, carriage);
  const disc = (x: number, r: number) => circle(28).map(a => P(x, ROLL_Y + r * Math.cos(a), ROLL_Z + r * Math.sin(a)));
  const barrel = (x0: number, x1: number, r: number) => {
    mk('path', { d: poly(hull([...disc(x0, r), ...disc(x1, r)])), class: 'sil' }, carriage);
    mk('path', { d: poly(disc(x1, r - 1.6)), class: 'nf lo' }, carriage);
  };
  barrel(-9, -2, 5);
  barrel(-2, W + 2, ROLL_R);
  barrel(W + 2, W + 9, 5);
  // The lever that sends the carriage back
  mk('path', { d: open([P(-6, ROLL_Y, ROLL_Z + 3), P(-6, ROLL_Y + 12, ROLL_Z + 12), P(-6, ROLL_Y + 26, ROLL_Z + 13)]), class: 'nf sil' }, carriage);

  // The sheet leaves the back of the roller and leans away as it rises.
  const x0 = (W - SHEET) / 2;
  const up = (x: number, s: number): P2 => P(x, ROLL_Y - 4 - s * 0.16 - s * s * 0.0016, ROLL_Z + 4 + s);
  const slide = P(1, 0, 0), origin = P(0, 0, 0);
  const perX: P2 = [slide[0] - origin[0], slide[1] - origin[1]];

  // ── Keys, back row first so a nearer key covers a farther one ──
  const slope = (y: number) => TOP - ((y - DECK) / (FRONT - DECK)) * (TOP - LIP);
  interface Key { x: number; y: number; r: number; wide: number; cap: SVGPathElement; top: SVGPathElement; s: Spring; at: P2; drawn: number }
  const keys: Key[] = [];
  const addKey = (x: number, y: number, r: number, wide: number) => keys.push({
    x, y, r, wide, cap: mk('path', { class: '' }, g), top: mk('path', { class: 'nf lo' }, g), s: spring(0, { eps: 0.02 }), at: P(x, y, slope(y) + 4), drawn: NaN,
  });
  for (let row = 0; row < ROWS; row++) for (let c = 0; c < COLS; c++) addKey(13 + c * 10.4 + row * 1.6, 51 + row * 11.5, 3.7, 0);
  addKey(W / 2, 87, 3, 24); // the space bar
  function drawKey(k: Key) {
    if (k.s.x === k.drawn) return;
    k.drawn = k.s.x;
    const ring = (lift: number, r: number) => circle(20).map(a => {
      const y = k.y + r * Math.sin(a);
      return P(k.x + r * Math.cos(a) + (Math.cos(a) > 0 ? k.wide : -k.wide), y, slope(y) + lift);
    });
    const height = 4.5 - 3.6 * k.s.x;
    k.cap.setAttribute('d', poly(hull([...ring(0.4, k.r), ...ring(height, k.r)])));
    k.top.setAttribute('d', poly(ring(height, k.r - 1)));
  }

  // ── Two springs move the paper: how far along the line, and how many lines ──
  const along = spring(0.62, { eps: 0.002 });
  const lines = spring(4, { eps: 0.005 });
  function drawPage() {
    const shift = TRAVEL * (0.5 - along.x);
    carriage.setAttribute('transform', `translate(${(perX[0] * shift).toFixed(2)} ${(perX[1] * shift).toFixed(2)})`);
    const height = MARGIN + lines.x * PITCH + 8;
    const steps = Array.from({ length: 9 }, (_, k) => (k * height) / 8);
    sheet.setAttribute('d', poly([...steps.map(s => up(x0, s)), ...steps.slice().reverse().map(s => up(x0 + SHEET, s))]));
    const row = (n: number, share: number) => {
      const s = MARGIN + (lines.x - n) * PITCH;
      return seg(up(x0 + 8, s), up(x0 + 8 + (SHEET - 16) * share, s));
    };
    const now = Math.round(lines.x);
    typed.setAttribute('d', Array.from({ length: now - 1 }, (_, i) => row(i + 1, LINE[i])).join(''));
    current.setAttribute('d', row(now, Math.max(0.04, along.x)));
  }

  const loop = register(stage, dt => {
    const a = stepS(along, dt), b = stepS(lines, dt);
    let moving = a || b;
    drawPage();
    for (const k of keys) { if (stepS(k.s, dt)) moving = true; drawKey(k); }
    return moving;
  });
  bag.add(loop.unregister);

  let pull = value;
  let hand: P2 | null = null;
  function aim() {
    along.t = hand ? clamp((hand[0] - 80) / 240, 0, 1) : 0.62 + 0.36 * pull;
    lines.t = hand ? Math.round(1 + clamp((270 - hand[1]) / 210, 0, 1) * (MAX_LINES - 1)) : 4;
    // Measured to where the keys rest, never to where they are now, or a key would
    // slip out from under the pointer and bounce.
    let near = keys[12];
    if (hand) for (const k of keys) {
      if (Math.hypot(k.at[0] - hand[0], k.at[1] - hand[1]) < Math.hypot(near.at[0] - hand[0], near.at[1] - hand[1])) near = k;
    }
    for (const k of keys) k.s.t = hand && k === near ? 1 : 0;
    read(hand ? `Line ${lines.t}` : '');
    loop.wake();
  }
  bag.add(pointer(stage, { move: p => { hand = p; aim(); }, leave: () => { hand = null; aim(); } }));
  bag.add(() => svg.replaceChildren());
  drawPage();
  keys.forEach(drawKey);
  aim();

  return { set: v => { pull = v; aim(); }, destroy: bag.dispose };
};
