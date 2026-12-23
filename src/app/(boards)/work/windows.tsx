import type { CSSProperties, ReactNode } from 'react';
import type { Project, WindowName } from '../boards/projects';
import { RUN } from '../boards/Proofs';
import s from './windows.module.css';

// Every tile on the wall shows one product window in the same frame: a title
// bar, and under it the one moment of the project that pays off. A project.md
// asks for a window by name (`window: digest`). A project with a clip or a
// picture and no window has that shown in the same frame.
// To add a window: write it here, add its name to WINDOWS in
// boards/projects.ts and to WINDOW at the foot of this file.
//
// A window sits inside the tile's button, so it is made of spans only. Its
// sizes are in em, and the frame's own size follows the tile's width, so a
// window looks the same on a wide tile and a narrow one.

/** The frame every tile shares. `bare` is for a clip or a picture, which fills it edge to edge. */
export function Frame({ title, dark, bare, children }: { title: string; dark?: boolean; bare?: boolean; children: ReactNode }) {
  return (
    <span className={s.win} data-dark={dark || undefined}>
      <span className={s.head}>{title}</span>
      <span className={s.body} data-bare={bare || undefined}>{children}</span>
    </span>
  );
}

/** A collection's tile: the windows of the projects it holds, fanned out, each on its own ground. */
export function Fan({ held }: { held: Project[] }) {
  return (
    <span className={s.fan}>
      {held.map((x, i) => (
        <span key={x.id} className={s.mini} style={{ '--ground': x.wall ?? x.ground, '--at': i - (held.length - 1) / 2 } as CSSProperties}>
          <b>{x.name}</b>
          <i />
        </span>
      ))}
    </span>
  );
}

// A line of writing that is not there to be read
const Bar = ({ w }: { w: number }) => <i className={s.bar} style={{ width: `${w}%` }} />;
const Chip = ({ kind, children }: { kind?: 'warn' | 'mute'; children: ReactNode }) => <span className={s.chip} data-kind={kind}>{children}</span>;
const Line = ({ w, kind, children }: { w: number; kind?: 'warn' | 'mute'; children: ReactNode }) => (
  <span className={s.line}><i className={s.bar} style={{ maxWidth: `${w}%` }} /><Chip kind={kind}>{children}</Chip></span>
);

// ─── Health Coach Platform: the AI's draft of a summary, waiting for the coach ──
const summary = (
  <>
    <span className={s.key}>AI draft <Chip kind="warn">Waiting for you</Chip></span>
    <Bar w={94} /><Bar w={80} /><Bar w={88} />
    <span><span className={s.btn} data-on>Approve</span> <span className={s.btn}>Edit</span></span>
  </>
);

// ─── Lumen: a question and the start of its answer, with its numbered source.
// The words are from the recorded answer in public/prototype/lumen-cut.mp4, shortened.
const answer = (
  <>
    <span className={s.ask}>Explain the thesis in layman&apos;s terms</span>
    <span>The thesis investigates how to recognize human emotions when a person is wearing a face mask <b className={s.cite}>[2]</b></span>
  </>
);

// ─── AutoDoc: one step of a finished guide. The sentence and the picture are
// from the recorded guide in public/prototype/autodoc-cut.mp4.
const guide = (
  <>
    <span className={s.key}><b className={s.num}>3</b>Type your entry into the text area</span>
    <i className={s.shot} />
  </>
);

// ─── Research Agent: the claims of one recorded run, by verdict ──────────────
const digest = (
  <>
    <span className={s.key}>{RUN.matched + RUN.partial + RUN.unchecked} claims, each held against its source</span>
    <Line w={100}>{RUN.matched} backed by a quote</Line>
    <Line w={82} kind="warn">{RUN.partial} partly</Line>
    <Line w={64} kind="mute">{RUN.unchecked} not checked</Line>
  </>
);

// ─── Check-in Agent: an email sent on time, and its reply read ───────────────
const checkin = (
  <>
    <span className={s.line}><span className={s.key}>Daily check-in</span><Chip>Sent on time</Chip></span>
    <Bar w={86} /><Bar w={62} />
    <span className={s.line}><span className={s.key}>Reply</span><Chip>Read and filed</Chip></span>
    <Bar w={74} />
  </>
);

/** `window:` the product window a wall tile shows */
export const WINDOW: Record<WindowName, { title: string; dark?: boolean; body: ReactNode }> = {
  summary: { title: 'Session summary', body: summary },
  answer: { title: 'Lumen', dark: true, body: answer },
  guide: { title: 'Guide', body: guide },
  digest: { title: 'Digest', body: digest },
  checkin: { title: 'Check-in', body: checkin },
};
