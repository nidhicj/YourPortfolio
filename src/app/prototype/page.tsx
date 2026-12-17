import type { Metadata } from 'next';
import { Cabin, Libre_Baskerville } from 'next/font/google';
import BoardRail from './BoardRail';

// The real site at `/` is untouched, so the new fonts load on this route only.
const head = Libre_Baskerville({ weight: '400', subsets: ['latin'], variable: '--font-head' });
const body = Cabin({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  title: 'Board drag prototype',
  robots: { index: false, follow: false },
};

export default function PrototypePage() {
  return <div className={`${head.variable} ${body.variable}`}><BoardRail /></div>;
}
