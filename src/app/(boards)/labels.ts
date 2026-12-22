export type BoardId = 'intro' | 'work' | 'blog' | 'contact';

export const labelFor: Record<BoardId, string> = {
  intro:   'Intro',
  work:    'Work',
  blog:    'Corner', // the id stays 'blog', so BoardRail.tsx needs no change
  contact: 'Contact',
};
