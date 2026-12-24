import type { Metadata } from 'next';
import './globals.css';
import { siteMeta } from '@/data/profile';
import { THEME_SCRIPT } from './(boards)/theme';

export const metadata: Metadata = {
  title:       siteMeta.title,
  description: siteMeta.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The theme is written on <html> before React starts, so the two may differ here
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
