import type { Chapter } from './types';

export const blog: Chapter = {
  id:          'blog',
  number:      ' ',
  name:        'Blog',
  composition: 'blog',
  bg:          'cream',
  title:       'Blog',
  role:        '',
  cover:       'blogs/blog_02.jpg',
  articles: [
    {
      title:     'Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod',
      thumbnail: 'blogs/post_01/post_01.jpeg',
      href:      '/blog/lorem-ipsum-one',
    },
    {
      title:     'From the model to the Stem: Validating a Laser Weeder in a Tomato Field',
      thumbnail: 'blogs/post_02/thumbnail.jpeg',
      href:      '/blog/from-the-model-to-the-stem',
    },
    {
      title:     'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum',
      thumbnail: 'blogs/post_03/post_03.jpeg',
      href:      '/blog/lorem-ipsum-three',
    },
  ],
};
