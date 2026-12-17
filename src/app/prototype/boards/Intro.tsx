'use client';

import { Arcs } from '../figures/Arcs';
import { Status } from './artifacts';
import { FileTray } from './FileTray';
import { HandOver } from './HandOver';
import { openBoard } from './open';
import { profile } from '@/data/profile';
import s from './boards.module.css';

export function Intro() {
  return (
    <div className={s.intro}>
      <Arcs quiet />
      <div>
        <h1>{profile.name}</h1>
        <p className={s.role}>AI engineer. I build agents and automations.</p>
        <div className={s.actions}>
          <button type="button" className={s.primary} onClick={() => openBoard(1)}>See my work</button>
          <button type="button" className={s.secondary} onClick={() => openBoard(3)}>Contact me</button>
          <Status tone="passed">{profile.status}</Status>
        </div>
        <HandOver />
      </div>
      <FileTray />
    </div>
  );
}
