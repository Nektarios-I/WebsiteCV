import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import type { ReactNode } from 'react';

import './globals.css';

import { PERSONAL } from '../../site.config';
import { JsonLd } from '@/components/seo/JsonLd';
import { SITE } from '@/lib/constants';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: SITE.title, template: `%s | ${PERSONAL.name}` },
  description: SITE.description,
  metadataBase: new URL(SITE.url),
  authors: [{ name: PERSONAL.name }],
  openGraph: {
    siteName: PERSONAL.name,
    locale: 'en_US',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#0c0e11' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${geistSans.variable} antialiased`}>
        <a
          href="#main-content"
          className="bg-accent text-accent-foreground sr-only z-[100] rounded-lg px-4 py-2 focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
          Skip to main content
        </a>
        <JsonLd type="WebSite" />
        {children}
      </body>
    </html>
  );
}
