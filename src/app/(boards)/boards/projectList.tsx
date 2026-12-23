'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { Project } from './projects';

// The projects are read from content/work/ on the server (work/load.ts) and
// handed down from layout.tsx, so the Work and Intro boards can list them
// without BoardRail.tsx having to pass anything along.
const Projects = createContext<Project[]>([]);
export const useProjects = () => useContext(Projects);
export function ProjectsProvider({ projects, children }: { projects: Project[]; children: ReactNode }) {
  return <Projects.Provider value={projects}>{children}</Projects.Provider>;
}
