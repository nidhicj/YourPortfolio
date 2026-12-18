import type { Metadata } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import BoardRail from './BoardRail';
import { Stage } from './Stage';

const ui = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-ui' });

export const metadata: Metadata = {
  title: 'Nidhi Joshi, AI engineer',
  description: 'I build AI agents and automations.',
  robots: { index: false, follow: false }, // not launched yet: remove this line when the redesign is deployed
};

// The rail is drawn here and not in page.tsx, so it survives a move to a
// project's address and back. `children` is the project page, or nothing.
export default function PrototypeLayout({ children }: { children: ReactNode }) {
  return <div className={ui.variable}><Stage rail={<BoardRail />}>{children}</Stage></div>;
}
