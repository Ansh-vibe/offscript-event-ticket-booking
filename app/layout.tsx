import type { Metadata, Viewport } from 'next';
import { Poppins } from 'next/font/google';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { SessionProvider } from '@/components/providers/session-provider';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  variable: '--font-poppins',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: {
    default: 'OFFSCRIPT: Discover your next unforgettable moment',
    template: '%s | OFFSCRIPT',
  },
  description:
    'OFFSCRIPT is an event ticket booking platform for concerts, conferences, sport and theatre, with live seat availability and confirmed bookings.',
};

export const viewport: Viewport = {
  themeColor: '#120826',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${poppins.variable} bg-background`}>
      <body className="min-h-dvh font-sans text-ink antialiased">
        <SessionProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-violet focus:px-5 focus:py-2.5 focus:font-semibold focus:text-white"
          >
            Skip to content
          </a>
          <SiteHeader />
          {children}
          <SiteFooter />
        </SessionProvider>
      </body>
    </html>
  );
}
