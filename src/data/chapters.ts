export type { Composition, PanelBg, Stat, Link, BlogArticle, Chapter } from './chapters/types';

import type { Chapter } from './chapters/types';
import { hero } from './chapters/hero';
import { lumen } from './chapters/lumen';
import { autodoc } from './chapters/autodoc';
import { projectionMapper } from './chapters/projection-mapper';
import { weedDetection } from './chapters/weed-detection';
import { blog } from './chapters/blog';
import { about } from './chapters/about';
import { cta } from './chapters/cta';

// Reorder this array to change chapter order on the page.
export const chapters: Chapter[] = [
  hero,
  lumen,
  autodoc,
  projectionMapper,
  weedDetection,
  blog,
  about,
  cta,
  ];
