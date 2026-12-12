import type { Metadata, Viewport } from 'next';
import { Fraunces, Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/layout/site-header';
import { SessionProvider } from '@/components/providers/session-provider';
import './globals.css';

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  title: {
    default: 'OFFSCRIPT: Discover your next unforgettable moment',
    template: '%s | OFFSCRIPT',
  },
  description:
    'OFFSCRIPT is an event ticket booking platform for concerts, conferences, sport and theatre, with live seat availability and confirmed bookings.',
};

export const viewport: Viewport = {
  themeColor: '#f5f1e8',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} bg-background`}>
      <body className="min-h-dvh font-sans text-ink antialiased">
        <SessionProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-card focus:bg-citron focus:px-4 focus:py-2 focus:font-semibold focus:text-ink"
          >
            Skip to content
          </a>
          <SiteHeader />
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
