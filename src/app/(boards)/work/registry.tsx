// The parts of a project that are code, by the names a project.md calls them.
// To add one: write the component, add its name to the list in
// boards/projects.ts, and add it here. Then any project.md can ask for it.
// The wall's drawings are kept apart, in work/drawings.tsx, so that the wall
// does not have to load every exhibit.

import type { ReactNode } from 'react';
import type { Exhibit, Widget } from '../boards/projects';
import { Cited } from '../project/exhibits/Cited';
import { Day } from '../project/exhibits/Day';
import { Recording } from '../project/exhibits/Recording';
import { Run } from '../project/exhibits/Run';
import { Warp } from '../project/exhibits/Warp';
import { Models } from '../project/widgets';

/** `exhibit:` a working piece of a project. The page does not show these at present. */
export const EXHIBIT: Record<Exhibit, ReactNode> = {
  cited: <Cited />,
  recording: <Recording />,
  run: <Run />,
  day: <Day />,
  warp: <Warp />,
};

/** `widget:` a part of a section you can press */
export const WIDGET: Record<Widget, ReactNode> = {
  models: <Models />,
};
