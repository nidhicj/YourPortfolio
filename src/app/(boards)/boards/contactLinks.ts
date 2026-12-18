import { chapters } from '@/data/chapters';

// hero.links, because the GitHub and LinkedIn links on the cta chapter are unfinished
const links = chapters.find(c => c.id === 'hero')!.links!;
export const href = (label: 'Email' | 'LinkedIn' | 'GitHub' | 'Resume') => links.find(l => l.label === label)!.href;
export const email = href('Email').replace('mailto:', '');
