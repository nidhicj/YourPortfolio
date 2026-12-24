import type { Block, Fill, Part } from '../boards/projects';
import { Slot } from '../boards/Slot';
import { WIDGET } from '../work/registry';
import s from './project.module.css';

// A picture or a clip from the project's folder, or an empty slot where one is still to come
export function FillView({ fill }: { fill: Fill }) {
  const m = fill.media;
  if (!m) return <Slot what={fill.what} className={s.gap} />;
  const look = fill.wide ? `${s.picture} ${s.wide}` : s.picture;
  // A wide drawing sits in the page itself. It is one of Nidhi's own files, read when the site is built
  if (m.svg) return <div className={look} role="img" aria-label={fill.what} dangerouslySetInnerHTML={{ __html: m.svg }} />;
  if (m.video) return <video className={look} src={m.src} aria-label={fill.what} controls muted playsInline preload="metadata" />;
  // eslint-disable-next-line @next/next/no-img-element -- the pictures are Nidhi's own files, shown as they are
  return <img className={look} src={m.src} alt={fill.what} loading="lazy" />;
}

function BlockView({ block: b }: { block: Block }) {
  switch (b.kind) {
    case 'text': return <p>{b.text}</p>;
    case 'list': return <ul className={s.list}>{b.items.map(x => <li key={x}>{x}</li>)}</ul>;
    case 'nums': return <dl className={s.nums}>{b.nums.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
    case 'fill': return <FillView fill={b.fill} />;
    case 'widget': return WIDGET[b.widget];
    case 'point': return <p className={s.point}>{b.text}</p>;
  }
}

/** What one section holds. With nothing written, it is one empty slot that says what belongs there. */
export function SectionBody({ parts, slot }: { parts: Part[]; slot: string }) {
  if (!parts.length) return <Slot what={slot} />;
  return parts.map(part => (
    <div key={part.title ?? ''} className={part.title ? s.sub : undefined}>
      {part.title && <h3>{part.title}</h3>}
      {part.blocks.map((b, i) => <BlockView key={i} block={b} />)}
      {!part.blocks.length && <Slot what="this part" className={s.gap} />}
    </div>
  ));
}
