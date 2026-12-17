'use client';

import { useId, useState, type MouseEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Hairline } from '../figures/Hairline';
import { ResearchRun } from '../figures/ResearchRun';
import { mountWall } from '../figures/wall';
import { Flow } from './artifacts';
import { Cited } from './Cited';
import {
  autodocCapture, autodocExport, autodocRedaction, lumenAnswer, lumenLive, mapperMask, mapperMesh,
  mapperWarp, noDuplicates, onSchedule, quoteExists, reportPassages, researchRun, secondModel, selfHeals,
} from './sources';
import s from './boards.module.css';

interface Project { id: string; title: string; kind: string; panel: ReactNode }

const PROJECTS: Project[] = [
  {
    id: 'lumen',
    title: 'Lumen',
    kind: 'Answers questions about your documents, with sources',
    panel: (
      <>
        <p className={s.asked}><span>Asked about Report.pdf</span>Explain the thesis in layman terms</p>
        <div className={s.answer}>
          {lumenAnswer.map((part, i) => <Cited key={i} lead={part.lead} text={part.text} sources={reportPassages} />)}
        </div>
        <p className={s.panelFoot}>
          <span>A real answer from the recorded demo. The chosen model failed, so Lumen fell back to another free one.</span>
          <a href={lumenLive.href} target="_blank" rel="noreferrer">{lumenLive.label}</a>
        </p>
      </>
    ),
  },
  {
    id: 'research-agent',
    title: 'Research Agent',
    kind: 'Reads up on a topic and checks its own claims',
    panel: (
      <>
        <div className={s.artifact}><ResearchRun /></div>
        <div className={s.facts}>
        <Cited startOpen={1} sources={{ 1: secondModel }} text={['One AI model writes the summary, and a different one checks it', 1, '.']} />
        <Cited sources={{ 2: quoteExists }} text={['Code makes the final call: no matching quote in the source, no pass', 2, '.']} />
        <Cited sources={{ 3: researchRun }} text={['In a recorded run, 7 of 11 claims had a verified quote and 4 were marked partial', 3, '.']} />
      </div>
      </>
    ),
  },
  {
    id: 'check-in-agent',
    title: 'Check-in Agent',
    kind: 'Sends scheduled emails and reads the replies',
    panel: (
      <>
        <div className={s.artifact}><Flow label="What happens when a model is retired" steps={[{ tone: 'working', text: 'Daily model check' }, { tone: 'partial', text: 'Model retired' }, { tone: 'working', text: 'Switch to a backup' }, { tone: 'passed', text: 'Emails keep going' }]} /></div>
        <div className={s.facts}>
        <Cited startOpen={1} sources={{ 1: onSchedule }} text={['It wakes up every 15 minutes, with no server to maintain', 1, '.']} />
        <Cited sources={{ 2: noDuplicates }} text={['A late or skipped run never sends the same email twice', 2, '.']} />
        <Cited sources={{ 3: selfHeals }} text={['When its AI model is retired, it switches to another one', 3, '.']} />
      </div>
      </>
    ),
  },
  {
    id: 'autodoc',
    title: 'AutoDoc',
    kind: 'Turns a browser workflow into a step-by-step guide',
    panel: (
      <>
        <div className={s.artifact}><Flow label="From clicks to a guide" steps={[{ tone: 'working', text: 'Record clicks' }, { tone: 'working', text: 'Take screenshots' }, { tone: 'partial', text: 'Blur personal details' }, { tone: 'passed', text: 'Export the guide' }]} /></div>
        <div className={s.facts}>
        <Cited startOpen={1} sources={{ 1: autodocCapture }} text={['A Chrome extension records your clicks and takes screenshots while you work', 1, '.']} />
        <Cited sources={{ 2: autodocRedaction }} text={['Personal details in the screenshots are detected and blurred', 2, '.']} />
        <Cited sources={{ 3: autodocExport }} text={['Finished guides export as PDF or HTML', 3, '.']} />
      </div>
      </>
    ),
  },
  {
    id: 'projection-mapper',
    title: 'Projection Mapper',
    kind: 'Fits pictures and video onto real walls',
    panel: (
      <>
        <div className={s.artifact}><Hairline label="Line drawing of a flat grid bending to fit a wall with bumps" mount={mountWall} /></div>
        <div className={s.facts}>
        <Cited startOpen={1} sources={{ 1: mapperWarp }} text={['Drag a picture or video until it fits the real surface, then send it to the projector', 1, '.']} />
        <Cited sources={{ 2: mapperMesh }} text={['Curved or uneven walls get a mesh of up to 16 by 16 points', 2, '.']} />
        <Cited sources={{ 3: mapperMask }} text={['Masks keep light off switches, frames and windows', 3, '.']} />
      </div>
      </>
    ),
  },
];

export function Work() {
  const [selected, setSelected] = useState(PROJECTS[0].id);
  const base = useId();

  function select(id: string, e: MouseEvent<HTMLButtonElement>) {
    // On phones the panel sits under its title, so closing one higher up would
    // pull the title you just pressed off the screen. Hold it where it was.
    const button = e.currentTarget;
    const scroller = button.closest<HTMLElement>('[data-scroller]');
    const before = button.getBoundingClientRect().top;
    flushSync(() => setSelected(id));
    if (scroller) scroller.scrollTop += button.getBoundingClientRect().top - before;
  }

  return (
    <div className={s.work}>
      <h2>Work</h2>
      {PROJECTS.map(p => {
        const isOpen = p.id === selected;
        return (
          <div key={p.id} className={s.project}>
            <h3>
              <button
                type="button"
                className={s.projectButton}
                data-project={p.id}
                aria-expanded={isOpen}
                aria-controls={`${base}${p.id}`}
                onClick={e => select(p.id, e)}
              >
                <span className={s.projectTitle}>{p.title}</span>
                <span className={s.projectKind}>{p.kind}</span>
              </button>
            </h3>
            <div id={`${base}${p.id}`} className={s.panel} role="region" aria-label={p.title} hidden={!isOpen}>
              {p.panel}
            </div>
          </div>
        );
      })}
    </div>
  );
}
