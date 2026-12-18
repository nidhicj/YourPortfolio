export type BoardId = 'intro' | 'work' | 'blog' | 'contact';

export const labelFor: Record<BoardId, string> = {
  intro:   'Intro',
  work:    'Work',
  blog:    'Blog',
  contact: 'Contact',
};
