import { HL, type P2, type Spring } from './kernel';
import type { Mount } from './Hairline';

// Projection Mapper: a picture's grid bending to fit a wall that is not flat.
// The points near the pointer are pulled up, each on its own spring, so the grid
// follows the hand. At rest it already lies over two bumps.

const { Cam, clamp, facing, fit, flatDot, mk, open, place, pointer, poly, prism, proj, put, register, rings, solid, spring, stepS, unproj, disposer } = HL;

const N = 11, CELL = 13, SIZE = N * CELL, BASE = 7, PEAK = 46, REACH = 46, EDGE = 8;
const bump = (x: number, y: number, cx: number, cy: number, r: number) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r));
const resting = (x: number, y: number) => BASE + 30 * bump(x, y, SIZE * 0.3, SIZE * 0.36, 34) + 15 * bump(x, y, SIZE * 0.76, SIZE * 0.66, 28);

export const mountWall: Mount = ({ stage, svg, read }) => {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.6);
  fit(C, [[-EDGE, -EDGE, -5], [SIZE + EDGE, SIZE + EDGE, -5], [SIZE + EDGE, -EDGE, 0], [-EDGE, SIZE + EDGE, 0], [10, 10, PEAK]], 200, 162);
  const P = proj(C);
  const g = mk('g', {}, svg);
  const [ring, inner] = rings(-EDGE, -EDGE, SIZE + EDGE, SIZE + EDGE, 9, 2.2);
  put(solid(g), prism(P, facing(C), ring, inner, -5, 0));

  const id = (i: number, j: number) => j * (N + 1) + i;
  const home: number[] = [];
  const points: Spring[] = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    home.push(resting(i * CELL, j * CELL));
    points.push(spring(home[home.length - 1], { eps: 0.04 }));
  }
  const at = (i: number, j: number): P2 => P(i * CELL, j * CELL, points[id(i, j)].x);

  // Filled squares painted from the far corner forwards, so a bump hides what is
  // behind it. The far edges go first and the near edges last for the same reason.
  const farEdge = mk('path', { class: 'nf sil' }, g);
  const squares: { i: number; j: number; el: SVGPathElement }[] = [];
  for (let sum = 0; sum <= 2 * (N - 1); sum++) for (let i = 0; i < N; i++) {
    const j = sum - i;
    if (j >= 0 && j < N) squares.push({ i, j, el: mk('path', {}, g) });
  }
  const nearEdge = mk('path', { class: 'nf sil' }, g);
  const corners: P2[] = [[0, 0], [N, 0], [0, N], [N, N]];
  const cornerDots = corners.map(() => flatDot(g, C, 1.7, 'dot m'));
  const mark = flatDot(g, C, 2.6, 'dot');
  const steps = Array.from({ length: N + 1 }, (_, i) => i);
  const peak: P2 = [3, 4]; // the point nearest the top of the resting bump
  let chosen = peak;

  function draw() {
    for (const { i, j, el } of squares) el.setAttribute('d', poly([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]));
    farEdge.setAttribute('d', open([...steps.map(j => at(0, N - j)), ...steps.slice(1).map(i => at(i, 0))]));
    nearEdge.setAttribute('d', open([...steps.map(i => at(i, N)), ...steps.slice(1).map(j => at(N, N - j))]));
    cornerDots.forEach((el, k) => place(el, at(...corners[k])));
    place(mark, at(...chosen));
  }

  let moving = true;
  const loop = register(stage, dt => {
    const was = moving;
    moving = false;
    for (const p of points) if (stepS(p, dt)) moving = true;
    if (moving || was) draw(); // one last draw lands the final position
    return moving;
  });
  bag.add(loop.unregister);

  function aim(over: P2 | null) {
    points.forEach((p, k) => {
      const x = (k % (N + 1)) * CELL, y = Math.floor(k / (N + 1)) * CELL;
      p.t = over ? BASE + (PEAK - BASE) * bump(x, y, over[0], over[1], REACH) : home[k];
    });
    chosen = over ? [clamp(Math.round(over[0] / CELL), 0, N), clamp(Math.round(over[1] / CELL), 0, N)] : peak;
    read(over ? `Point ${chosen[0] + 1}, ${chosen[1] + 1}` : '');
    moving = true;
    loop.wake();
  }
  bag.add(pointer(stage, {
    move: p => {
      const [x, y] = unproj(C, p[0], p[1], 0); // the ground never moves, so neither does the hit test
      aim([clamp(x, 0, SIZE), clamp(y, 0, SIZE)]);
    },
    leave: () => aim(null),
  }));
  bag.add(() => svg.replaceChildren());
  draw();

  return { set: () => {}, destroy: bag.dispose };
};
