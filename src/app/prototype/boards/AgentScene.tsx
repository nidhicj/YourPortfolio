import type { CSSProperties } from 'react';
import s from './scene.module.css';

// An agent workflow drawn as an isometric belt: one agent writes, a second one
// checks, a person approves. The pages advance as the next board is pulled
// across: BoardRail sets --pull on [data-scene], CSS does the rest.
//
// World axes: x runs along the belt (pages move towards +x, which is down and
// left on screen), y runs across it, z is up. Shapes are filled and painted back
// to front, so nearer ones hide what is behind them. The stations start at belt
// height, which is why pages can slide in under one side and out of the other.

type P3 = [number, number, number];
type P2 = [number, number];

const flat = ([x, y, z]: P3): P2 => [(y - x) * 0.866, (x + y) * 0.5 - z];
const fmt = ([a, b]: P2) => `${a.toFixed(1)} ${b.toFixed(1)}`;
const line = (...p: P3[]) => `M${p.map(q => fmt(flat(q))).join('L')}`;
const face = (...p: P3[]) => `${line(...p)}Z`;

// The three faces of a box that can be seen from this side: front, side, top.
const faces = ([x0, x1]: P2, [y0, y1]: P2, [z0, z1]: P2) => [
  face([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]),
  face([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]),
  face([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]),
];
const box = (...b: Parameters<typeof faces>) => faces(...b).join('');

// A coloured block. The colour says what the station does, as in artifacts.tsx.
function Solid({ tone, at }: { tone: string; at: Parameters<typeof faces> }) {
  return <g className={s.solid} style={{ '--tone': `var(--${tone})` } as CSSProperties}>{faces(...at).map(d => <path key={d} d={d} />)}</g>;
}

const BELT = 30;                    // height of the belt
const HALF = 46;                    // half its width
const WRITER: P2 = [-290, -200];
const CHECKER: P2 = [-2, 76];
const PERSON: P2 = [212, 300];
const middle = ([a, b]: P2) => (a + b) / 2;

const GAP = 95;                     // from one page to the next
const TRAVEL = 2 * GAP;
const PAGES = [0, 1, 2, 3, 4, 5].map(k => 132 - k * GAP);

// The moment in the scroll (0 to 1) when a page that starts at x is inside a station.
const reaches = (x: number, station: P2) => ((middle(station) - x) / TRAVEL).toFixed(3);

const page = face([-28, -31, 0], [28, -31, 0], [28, 31, 0], [-28, 31, 0]);
const textLines = [-16, -4, 20].map(x => line([x, -22, 0], [x, x === 20 ? 4 : 22, 0])).join('');
const quoteLine = line([8, -22, 0], [8, 22, 0]);
const at = (p: P3) => { const [a, b] = flat(p); return `translate(${a.toFixed(1)} ${b.toFixed(1)})`; };
const vars = (v: Record<string, string>) => v as CSSProperties;

const [moveX, moveY] = flat([TRAVEL, 0, 0]);
const [dropX, dropY] = flat([0, 62, 0]);
const checkerX = middle(CHECKER);

const tick = flat([middle(PERSON), 0, 78]); // drawn flat to the screen, so it reads as a tick
const lens = face(...Array.from({ length: 36 }, (_, i): P3 => {
  const a = (i / 36) * Math.PI * 2;
  return [checkerX - 4 + 17 * Math.cos(a), HALF, 70 + 17 * Math.sin(a)];
}));

const SOURCES = [-240, -188, -136, -84]; // it searches the web, arXiv, Hugging Face and GitHub

const LABELS: { text: string; from: P3 }[] = [
  { text: 'Agent writes', from: [WRITER[0], -HALF, 112] },
  { text: 'Second agent checks', from: [CHECKER[0], -HALF, 104] },
  { text: 'You approve', from: [PERSON[0], -HALF, 78] },
];

export function AgentScene() {
  return (
    <svg
      data-scene
      className={s.scene}
      viewBox="-385 -310 770 578"
      role="img"
      aria-label="Line drawing of a workflow: one agent writes pages, a second agent checks them, and a person approves the ones that pass"
    >
      <defs>
        {/* Hides the part of the rejected page that is still inside the checker */}
        <clipPath id="left-out"><path d={face([-80, HALF, 20], [160, HALF, 20], [160, 260, 20], [-80, 260, 20])} /></clipPath>
      </defs>

      <path d={box([-310, 320], [-92, 168], [-14, 0])} />
      <path d={box([-290, 300], [-HALF, HALF], [0, BELT])} />
      <path className={s.faint} d={Array.from({ length: 22 }, (_, i) => line([-276 + i * 26, -HALF, BELT], [-276 + i * 26, HALF, BELT])).join('')} />

      <g className={s.pages} style={vars({ '--move-x': `${moveX.toFixed(1)}px`, '--move-y': `${moveY.toFixed(1)}px` })}>
        {PAGES.map(x => (
          <g key={x} transform={at([x, 0, BELT])}>
            <g className={s.page} style={vars({ '--in': reaches(x, WRITER), '--out': reaches(x, PERSON) })}>
              <path d={page} />
              <path className={s.text} d={textLines} />
              <path className={s.text} d={quoteLine} />
              <path className={s.quote} style={vars({ '--at': reaches(x, CHECKER) })} d={quoteLine} />
            </g>
          </g>
        ))}
      </g>

      <Solid tone="blue" at={[WRITER, [-HALF, HALF], [BELT, 112]]} />
      <path className={s.faint} d={face([-276, HALF, 48], [-214, HALF, 48], [-214, HALF, 96], [-276, HALF, 96])} />
      <path className={s.accent} d={line([-266, HALF, 84], [-236, HALF, 84]) + line([-266, HALF, 72], [-224, HALF, 72]) + line([-266, HALF, 60], [-246, HALF, 60])} />

      <Solid tone="red" at={[CHECKER, [-HALF, HALF], [BELT, 104]]} />
      <path className={s.accent} d={lens + line([checkerX + 9, HALF, 57], [checkerX + 24, HALF, 42])} />

      <Solid tone="amber" at={[[4, 70], [HALF, 150], [0, 20]]} />
      <g clipPath="url(#left-out)">
        <g className={s.rejected} style={vars({ '--drop-x': `${dropX.toFixed(1)}px`, '--drop-y': `${dropY.toFixed(1)}px` })}>
          <g transform={at([checkerX, 50, 20])} className={s.page}>
            <path d={page} />
            <path className={s.text} d={textLines + quoteLine} />
          </g>
        </g>
      </g>

      {SOURCES.map(x => (
        <g key={x}>
          <path className={s.faint} d={line([x + 17, HALF, 0], [x + 17, 92, 0])} />
          <Solid tone="blue-pale" at={[[x, x + 34], [92, 126], [0, 30]]} />
        </g>
      ))}

      <Solid tone="green" at={[PERSON, [-HALF, HALF], [BELT, 78]]} />
      {[0, 1, 2, 3, 4].map(i => <path key={i} className={s.sheet} d={box([230 + (i % 2) * 3, 286 + (i % 2) * 3], [84, 146], [i * 6, i * 6 + 6])} />)}
      <path className={s.tick} d={`M${fmt(tick)}m-18 0l12 11l24 -23`} />

      <g className={s.labels}>
        {LABELS.map(({ text, from }) => {
          const [a, b] = flat(from);
          return (
            <g key={text}>
              <path d={`M${a.toFixed(1)} ${b.toFixed(1)}v-18`} />
              <text x={a.toFixed(1)} y={(b - 27).toFixed(1)}>{text}</text>
            </g>
          );
        })}
        <text className={s.aside} x="104" y="142">No source, left out</text>
        <text className={s.aside} x="236" y="70">Sources</text>
      </g>
    </svg>
  );
}
