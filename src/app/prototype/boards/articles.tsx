// SAMPLE ARTICLES. They show how the Blog will look; none has been published.
// The facts in them come from the projects' own code and reports, but the words are
// not Nidhi's yet. To publish one: rewrite it, set
// `sample: false`, and the labels disappear.

import type { ReactNode } from 'react';
import type { ProjectId } from './projects';
import s from './posts.module.css';

export interface Article {
  id: string;
  about: ProjectId;
  title: string;
  summary: string;
  sample: boolean;
  cover: ReactNode;
  body: ReactNode;
}

export const ARTICLES: Article[] = [
  {
    id: 'quote',
    about: 'research',
    title: 'Ask for the quote, not the confidence',
    summary: 'How a few lines of plain code stop an AI from marking its own homework.',
    sample: true,
    cover: (
      <Cover>
        <rect x="46" y="26" width="150" height="148" rx="4" className={s.paper} />
        <path d="M66 52h110M66 72h92M66 92h110M66 132h104M66 152h70" />
        <rect x="60" y="102" width="122" height="20" rx="2" className={s.tint} />
        <path d="M66 112h110" />
        <rect x="222" y="86" width="136" height="52" rx="4" className={s.tint} />
        <path d="M236 112h108" />
        <path d="M182 112h40" strokeDasharray="1 9" />
      </Cover>
    ),
    body: (
      <>
        <p>My research agent reads papers and writes summaries. It is not allowed to check them. A model that misread a sentence once is likely to repeat the mistake when you ask it to look again.</p>
        <p>A different model does the checking. It sees only the source text and the claims, and it has to answer with a quote. Then ordinary code looks for that quote.</p>
        <pre tabIndex={0}><code>{`# no real quote, no "grounded"
if verdict == "grounded" and not verified:
    verdict = "partial"`}</code></pre>
        <h4>What one run looked like</h4>
        <p>In a recorded run the agent wrote 14 claims. Seven had a quote that really was in the source. Four were only partly backed. Three were never checked, because no free model was available at that moment.</p>
        <p>That last number is the one I would show a client first. A report that admits what it skipped is worth more than one that looks complete.</p>
      </>
    ),
  },
  {
    id: 'retired',
    about: 'checkin',
    title: 'Your AI model will be retired one day',
    summary: 'Free models come and go. An agent that runs alone has to notice before you do.',
    sample: true,
    cover: (
      <Cover>
        <path d="M20 100h88" />
        <path d="M148 100h40" strokeDasharray="1 9" />
        <circle cx="128" cy="100" r="20" className={s.paper} />
        <path d="M120 92l16 16M136 92l-16 16" />
        <path d="M84 100c26 0 18 54 46 54h60c30 0 24-54 54-54" />
        <circle cx="160" cy="154" r="20" className={s.tint} />
        <path d="M151 154l7 7 12-14" />
        <path d="M244 100h136" />
        <path d="M366 88l14 12-14 12" />
      </Cover>
    ),
    body: (
      <>
        <p>My check-in agent runs on free models. They get added and retired all the time, and an agent that runs alone has nobody watching when its model goes.</p>
        <p>So it asks once a day whether its model still exists. If the answer is no, it picks a backup, carries on and sends me a note.</p>
        <h4>Keep the AI out of the easy parts</h4>
        <p>Structured replies are read by plain code. The model only sees free-form text. If it is down, the person still gets a confirmation, because that part never needed a model in the first place.</p>
      </>
    ),
  },
  {
    id: 'late',
    about: 'checkin',
    title: 'The reply that came three days late',
    summary: 'A small bug that only showed up in a real inbox.',
    sample: true,
    cover: (
      <Cover>
        {[0, 1, 2, 3, 4].map(i => <rect key={i} x={22 + i * 73} y="76" width="62" height="92" rx="4" className={i === 0 ? s.tint : s.paper} />)}
        <path d="M272 62C230 14 108 10 56 58" />
        <path d="M55 40v19h19" />
        <rect x="250" y="104" width="44" height="30" rx="3" className={s.tint} />
        <path d="M250 106l22 16 22-16" />
      </Cover>
    ),
    body: (
      <>
        <p>The agent sends an email, and a person answers it. Most answers come back the same day. Then a real one arrived three days late, and the question was which day it belonged to.</p>
        <p>The answer is the day the email was sent. A reply belongs to the question it answers, however long it takes.</p>
        <h4>Try it on yourself first</h4>
        <p>The agent ran on its schedule for five days in August 2026, with one user: me. That is a small test, and it is the kind that turns up late replies.</p>
      </>
    ),
  },
  {
    id: 'guide',
    about: 'autodoc',
    title: 'Nobody wants to write the guide',
    summary: 'So the tool watches you do the task once and writes it for you.',
    sample: true,
    cover: (
      <Cover>
        <rect x="26" y="40" width="148" height="112" rx="6" className={s.paper} />
        <path d="M26 62h148" />
        <rect x="46" y="82" width="62" height="26" rx="4" className={s.tint} />
        <path d="M92 98l10 34 8-13 15-3z" className={s.tint} />
        <path d="M194 96h30M214 86l11 10-11 10" />
        <rect x="246" y="22" width="126" height="154" rx="4" className={s.paper} />
        {[0, 1, 2].map(i => <g key={i}><circle cx="268" cy={50 + i * 46} r="9" className={s.tint} /><path d={`M288 ${46 + i * 46}h64M288 ${56 + i * 46}h40`} /></g>)}
      </Cover>
    ),
    body: (
      <>
        <p>Every team has a task that only one person knows how to do. Everyone agrees it should be written down. Nobody has the afternoon.</p>
        <p>AutoDoc sits in Chrome. You press record, do the task the way you always do, and press stop. Each click becomes a step with a screenshot.</p>
        <h4>The part people forget</h4>
        <p>Screenshots of real work contain real names and addresses. So the tool looks for personal details and blurs them before the guide is shared.</p>
        <p>The result can be edited, then saved as a PDF or a web page.</p>
      </>
    ),
  },
];

function Cover({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 400 200" className={s.cover} aria-hidden>{children}</svg>;
}
