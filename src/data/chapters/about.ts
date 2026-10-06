import type { Chapter } from './types';

export const about: Chapter = {
  id:          'about',
  number:      ' ',
  name:        'About',
  composition: 'about',
  bg:          'cream',
  label:       'About',
  title:       'Building AI \nthat ships.',
  role:        '',
  body:        'AI/ML engineer bridging research and production. Freelancing and building in public — from RAG pipelines and Chrome extension agents to projection mapping tools.',
  experience:  {
    role:     'AI/ML Engineer',
    company:  'Escarda Technologies',
    period:   'Jan 2023 – Sep 2024',
    location: 'Berlin',
  },
  education: [
    { degree: 'MSc Information Technology', school: 'University of Stuttgart', years: '2019–2022' },
    { degree: 'BE Electrical Engineering',  school: 'MSRIT Bengaluru',         years: '2013–2017' },
  ],
};
