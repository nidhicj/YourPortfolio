import type { Metadata } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import BoardRail from './BoardRail';
import { PiecesProvider } from './boards/pieces';
import { ProjectsProvider } from './boards/projectList';
import { loadPieces } from './corner/load';
import { PALETTE_CSS } from './palette';
import { Stage } from './Stage';
import { loadProjects } from './work/load';

const ui = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-ui' });

export const metadata: Metadata = {
  title: 'Nidhi Joshi, AI engineer',
  description: 'I build AI agents and automations.',
  robots: { index: false, follow: false }, // not launched yet: remove this line when the redesign is deployed
};

// The rail is drawn here and not in page.tsx, so it survives a move to a
// project's address and back. `children` is the project page, or nothing.
export default function PrototypeLayout({ children }: { children: ReactNode }) {
  // The Corner board's pieces come from the files in content/corner/, the projects from the folders in content/work/
  return (
    <div className={ui.variable}>
      {/* The colours of both themes, from palette.ts */}
      <style dangerouslySetInnerHTML={{ __html: PALETTE_CSS }} />
      <ProjectsProvider projects={loadProjects()}>
        <PiecesProvider pieces={loadPieces()}><Stage rail={<BoardRail />}>{children}</Stage></PiecesProvider>
      </ProjectsProvider>
    </div>
  );
}
