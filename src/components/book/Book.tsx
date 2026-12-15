import fs from 'node:fs';
import path from 'node:path';
import Image from 'next/image';
import { chapters } from '@/data/chapters';
import type { Chapter } from '@/data/chapters';
import { profile } from '@/data/profile';
import BookRuntime from './BookRuntime';

// ─── The printed book ─────────────────────────────────────────────────────────
// The whole site as one 18th-century volume, read top to bottom:
//   title page → preface → contents → a chapter per project → the author →
//   further reading → correspondence → colophon.
// The side margin carries the facts (stack, dates, links) as marginal notes, the way an
// annotated book does, so the main column stays pure prose.
//
// This is a Server Component: it runs at build time, reads the same chapter data the old
// layout used, and ships plain HTML. The only browser JavaScript is BookRuntime.

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const roman = (i: number) => NUMERALS[i] ?? String(i + 1);

const oneLine = (s: string) => s.replace(/\s*\n\s*/g, ' ').trim();
const paragraphs = (s?: string) => (s ?? '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);

// Runs at build time only: lets the page leave out a picture whose file is missing
// instead of shipping a broken-image icon.
const inPublic = (file: string) => fs.existsSync(path.join(process.cwd(), 'public', file));

// "https://github.com/nidhicj" → "github.com/nidhicj", "mailto:a@b.c" → "a@b.c"
const shown = (href: string) =>
  href.replace(/^mailto:/, '').replace(/^https?:\/\/(www\.)?/, '').replace(/^\/portfolio\//, '').replace(/\/$/, '');

const hero     = chapters.find(c => c.composition === 'hero')!;
const about    = chapters.find(c => c.composition === 'about')!;
const blog     = chapters.find(c => c.composition === 'blog')!;
const contact  = chapters.find(c => c.composition === 'cta')!;
const projects = chapters.filter(c => ![hero, about, blog, contact].includes(c));

// Reading order of the numbered chapters, with the name each shows in the running head.
const numbered: { chapter: Chapter; head: string }[] = [
  ...projects.map(c => ({ chapter: c, head: oneLine(c.title) })),
  { chapter: about,   head: 'Of the Author' },
  { chapter: blog,    head: 'Further Reading' },
  { chapter: contact, head: 'Correspondence' },
];
const numberOf = (c: Chapter) => numbered.findIndex(n => n.chapter === c);

// Catchword: old printers set the first word of the next page at the foot of each page,
// so a reader's eye (and the binder) could carry across the turn. Here: the next chapter.
function Catchword({ after }: { after: Chapter }) {
  const next = numbered[numberOf(after) + 1];
  if (!next) return null;
  return <p className="catchword" aria-hidden>{oneLine(next.chapter.title).split(' ')[0]}</p>;
}

function ChapterHead({ chapter }: { chapter: Chapter }) {
  return (
    <header className="chap-head">
      <p className="chap-no">Chap. {roman(numberOf(chapter))}.</p>
      <h2>{oneLine(chapter.title)}</h2>
      <span className="ornament" aria-hidden />
    </header>
  );
}

function Project({ chapter }: { chapter: Chapter }) {
  const paras = paragraphs(chapter.body);
  // Plates are numbered in their own sequence: only chapters that have a video get one.
  const plate = roman(projects.filter(c => c.video).indexOf(chapter));
  const n = numberOf(chapter);

  return (
    <section id={chapter.id} className="chapter leaf" data-head={numbered[n].head} data-folio={roman(n).toLowerCase()}>
      <ChapterHead chapter={chapter} />

      <div className="spread">
        <div className="text">
          {paras.map((p, i) => <p key={i} className={i === 0 ? 'dropcap' : undefined}>{p}</p>)}
        </div>
        <aside className="margin" aria-label={`Notes on ${oneLine(chapter.title)}`}>
          {chapter.label && <p className="note"><span className="note-k">Class</span>{chapter.label}</p>}
          {chapter.tech  && <p className="note"><span className="note-k">Built with</span>{chapter.tech}</p>}
          {(chapter.demoUrl || chapter.github) && (
            <p className="note">
              <span className="note-k">See</span>
              {chapter.demoUrl && <a href={chapter.demoUrl} target="_blank" rel="noopener noreferrer">The live demo</a>}
              {chapter.github  && <a href={chapter.github}  target="_blank" rel="noopener noreferrer">The source, on GitHub</a>}
            </p>
          )}
        </aside>
      </div>

      {chapter.video && (
        <figure className="plate">
          {/* controls: a visitor can always pause it. BookRuntime plays it only while on screen. */}
          <video src={chapter.video} muted loop playsInline controls preload="metadata" />
          <figcaption>Plate {plate}. {oneLine(chapter.title)}, at work.</figcaption>
        </figure>
      )}

      <Catchword after={chapter} />
    </section>
  );
}

export default function Book() {
  const [intro, ...introRest] = paragraphs(hero.body);
  const [greeting, name] = hero.title.split('\n').map(s => s.trim());
  const articles = blog.articles ?? [];

  return (
    <div className="book" id="top">
      <BookRuntime owner={profile.name} />

      {/* ── Title page, with the portrait as its frontispiece ─────────────── */}
      <header className="title-page">
        <figure className="frontispiece" data-in style={{ ['--d' as string]: '0.15s' }}>
          <div className="frontispiece__window">
            <Image src="landingPage/photo.jpg" alt={profile.name} width={469} height={532} priority className="frontispiece__still" />
            {/* decorative second image: the same portrait, moving */}
            <Image src="landingPage/gif22.gif" alt="" aria-hidden fill sizes="340px" className="frontispiece__live" />
          </div>
          <figcaption>Frontispiece</figcaption>
        </figure>

        <div className="title-block">
          <p className="title-greeting" data-in style={{ ['--d' as string]: '0.3s' }}>{greeting}</p>
          <h1 data-in style={{ ['--d' as string]: '0.45s' }}>
            {name.slice(0, -3)}<span className="rubric">{name.slice(-3)}</span>
          </h1>
          <span className="rule" aria-hidden data-in style={{ ['--d' as string]: '0.6s' }} />
          <p className="title-role" data-in style={{ ['--d' as string]: '0.7s' }}>{hero.role}</p>
          <p className="title-epigraph" data-in style={{ ['--d' as string]: '0.85s' }}>{hero.tagline}</p>
          <span className="ornament" aria-hidden data-in style={{ ['--d' as string]: '1s' }} />
          <p className="imprint" data-in style={{ ['--d' as string]: '1.1s' }}>
            <span>{profile.role}</span>
            <span>{profile.location}</span>
            <span>{profile.status}</span>
          </p>
          <a className="begin" href="#preface" data-in style={{ ['--d' as string]: '1.25s' }}>Begin reading</a>
        </div>
      </header>

      <main>
        {/* ── Preface ─────────────────────────────────────────────────────── */}
        <section id="preface" className="leaf preface" data-head="The Preface" data-folio="">
          <header className="chap-head">
            <h2>The Preface</h2>
            <span className="ornament" aria-hidden />
          </header>
          <div className="spread">
            <div className="text">
              <p className="dropcap">{intro}</p>
              {introRest.map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <aside className="margin" aria-label="Where to find the author">
              <p className="note">
                <span className="note-k">Find the author</span>
                {hero.links?.map(l => <a key={l.label} href={l.href}>{l.label}</a>)}
              </p>
            </aside>
          </div>
        </section>

        {/* ── Contents ────────────────────────────────────────────────────── */}
        {/* class is "toc", not "contents": Tailwind already owns `.contents` (display: contents),
            which would make this box vanish from the layout. */}
        <nav id="contents" className="leaf toc" aria-label="Contents">
          <h2>The Contents</h2>
          <ol>
            {numbered.map(({ chapter, head }, i) => (
              <li key={chapter.id}>
                <a href={`#${chapter.id}`}>
                  <span className="toc__no">{roman(i)}.</span>
                  <span className="toc__title">{oneLine(chapter.title)}</span>
                  <span className="leader" aria-hidden />
                  {/* what the leader points at: the project's class, or the section's name */}
                  <span className="toc__what">{projects.includes(chapter) ? chapter.label : head}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* ── A chapter per project ───────────────────────────────────────── */}
        {projects.map(c => <Project key={c.id} chapter={c} />)}

        {/* ── Of the author ───────────────────────────────────────────────── */}
        <section id={about.id} className="chapter leaf" data-head="Of the Author" data-folio={roman(numberOf(about)).toLowerCase()}>
          <ChapterHead chapter={about} />
          <div className="spread">
            <div className="text">
              {paragraphs(about.body).map((p, i) => <p key={i} className={i === 0 ? 'dropcap' : undefined}>{p}</p>)}
            </div>
            <aside className="margin" aria-label="Experience and education">
              {about.experience && (
                <p className="note">
                  <span className="note-k">Experience</span>
                  <strong>{about.experience.company}</strong>
                  {about.experience.role}, {about.experience.location}. {about.experience.period}.
                </p>
              )}
              {about.education?.map(e => (
                <p className="note" key={e.school}>
                  <span className="note-k">Education</span>
                  <strong>{e.degree}</strong>
                  {e.school}. {e.years}.
                </p>
              ))}
            </aside>
          </div>
          <Catchword after={about} />
        </section>

        {/* ── Further reading (the blog) ──────────────────────────────────── */}
        <section id={blog.id} className="chapter leaf" data-head="Further Reading" data-folio={roman(numberOf(blog)).toLowerCase()}>
          <ChapterHead chapter={blog} />
          <ol className="reading">
            {articles.map(a => (
              <li key={a.href}>
                <a href={a.href}>
                  {inPublic(a.thumbnail) && (
                    <span className="reading__plate">
                      <Image src={a.thumbnail} alt="" fill sizes="160px" />
                    </span>
                  )}
                  <span className="reading__title">{a.title}</span>
                </a>
              </li>
            ))}
          </ol>
          <Catchword after={blog} />
        </section>

        {/* ── Correspondence (contact) ────────────────────────────────────── */}
        <section id={contact.id} className="chapter leaf" data-head="Correspondence" data-folio={roman(numberOf(contact)).toLowerCase()}>
          <ChapterHead chapter={contact} />
          <ul className="letters">
            {contact.links?.map(l => (
              <li key={l.label}>
                <a href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
                  <span className="letters__label">{l.label}</span>
                  <span className="leader" aria-hidden />
                  <span className="letters__addr">{shown(l.href)}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      {/* Colophon: the note at the end of a book saying how it was made. */}
      <footer className="colophon leaf">
        <span className="ornament" aria-hidden />
        <p>Set in the Fell Types and Libre Caslon. Built with Next.js.</p>
        <p className="colophon__finis">Finis</p>
      </footer>
    </div>
  );
}
