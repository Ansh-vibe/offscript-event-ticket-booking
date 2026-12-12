import type { Metadata } from 'next';
import { FeaturedEvents } from '@/components/home/featured-events';
import { LandingHero } from '@/components/home/landing-hero';

export const metadata: Metadata = {
  title: 'Discover your next unforgettable moment',
};

export default function HomePage() {
  return (
    <main id="main">
      <LandingHero />
      <FeaturedEvents />
    </main>
  );
}
