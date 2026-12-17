'use client';

import { useState } from 'react';
import { openProject } from './open';
import s from './intro.module.css';

// "What should I automate for you?" The visitor picks a job in their own words
// and sees, step by step, how something Nidhi has built does it.
// Every step and result is taken from docs/case-studies.md or boards/sources.ts.
interface Job { id: string; ask: string; steps: string[]; result: string; project: string }

const JOBS: Job[] = [
  {
    id: 'research-agent',
    ask: 'Research and check facts',
    steps: ['Searches the web, arXiv and GitHub', 'Throws out weak sources', 'Summarises the rest', 'A second AI model checks each claim'],
    result: 'In a recorded run, 7 of 11 checked claims had an exact quote',
    project: 'Research Agent',
  },
  {
    id: 'lumen',
    ask: 'Ask my files questions',
    steps: ['Takes a PDF, a link or a Drive folder', 'Finds the passages that matter', 'Writes the answer', 'Numbers the sources'],
    result: 'If one AI model fails, it falls back to another',
    project: 'Lumen',
  },
  {
    id: 'check-in-agent',
    ask: 'Email people, read replies',
    steps: ['Wakes up every 15 minutes', 'Sends the email', 'Reads the reply and records it', 'Adjusts the next message'],
    result: 'A late run never sends the same email twice',
    project: 'Check-in Agent',
  },
  {
    id: 'autodoc',
    ask: 'Write how-to guides',
    steps: ['Records your clicks', 'Takes the screenshots', 'Blurs personal details', 'Exports a PDF or web page'],
    result: 'You do the task once, and the guide comes out of it',
    project: 'AutoDoc',
  },
];

export function HandOver() {
  const [job, setJob] = useState(JOBS[0]);
  return (
    <section className={s.handOver} aria-labelledby="hand-over">
      <h2 id="hand-over" className={s.ask}>What should I automate for you?</h2>
      <div className={s.asks}>
        {JOBS.map(j => (
          <button key={j.id} type="button" aria-pressed={j === job} onClick={() => setJob(j)}>{j.ask}</button>
        ))}
      </div>
      <div aria-live="polite">
        {/* The key makes React build a new list for each job, which replays the CSS animation */}
        <ol key={job.id} className={s.steps}>
          {job.steps.map(step => <li key={step}>{step}</li>)}
        </ol>
        <p className={s.result}>{job.result}</p>
      </div>
      <button type="button" className={s.textLink} onClick={() => openProject(job.id)}>See {job.project}</button>
    </section>
  );
}
