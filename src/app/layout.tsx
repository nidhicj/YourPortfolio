import type { Metadata } from 'next';
import './globals.css';
import { siteMeta } from '@/data/profile';
import ChatWidget from '@/components/ChatWidget';

export const metadata: Metadata = {
  title:       siteMeta.title,
  description: siteMeta.description,
  icons: {
    icon: [
      { url: '/favicon.ico',       sizes: 'any' },
      { url: '/favicon.svg',       type: 'image/svg+xml' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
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
