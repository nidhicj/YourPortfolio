import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { siteMeta } from '@/data/profile';
import ChatWidget from '@/components/ChatWidget';

export const metadata: Metadata = {
  title:       siteMeta.title,
  description: siteMeta.description,
  icons: {
    icon: [
      { url: 'portfolio/favicon.ico',       sizes: 'any' },
      { url: 'portfolio/favicon.svg',       type: 'image/svg+xml' },
      { url: 'portfolio/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
    ],
    apple: 'portfolio/apple-touch-icon.png',
  },
  manifest: 'portfolio/site.webmanifest',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        {/* In the root layout (not page.tsx) so Port Bot is on every page, blog included. */}
        <ChatWidget />
      </body>
    </html>
  );
}
