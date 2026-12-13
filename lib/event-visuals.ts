import type { EventCategory } from './types';

export interface EventVisual {
  src: string;
  alt: string;
}

const CATEGORY_VISUALS: Record<EventCategory, EventVisual> = {
  CONCERT: { src: '/images/concert-purple.jpg', alt: 'A live concert crowd under purple stage lights' },
  CONFERENCE: { src: '/images/conference.jpg', alt: 'A conference audience facing a bright stage' },
  SPORTS: { src: '/images/sports-stadium.jpg', alt: 'A packed sports stadium during a match' },
  THEATRE: { src: '/images/theatre.jpg', alt: 'A theatre stage with dramatic lighting' },
  OTHER: { src: '/images/comedy-mic.jpg', alt: 'A microphone on a warmly lit comedy stage' },
};

const CODE_VISUALS: Record<string, EventVisual> = {
  'NEON-SKYLINE-26': { src: '/images/hero-concert.jpg', alt: 'A concert crowd with hands raised toward the stage' },
  'INDIE-ROOTS-26': { src: '/images/festival-crowd.jpg', alt: 'Festival lights over a cheering crowd' },
  'STACKCONF-26': CATEGORY_VISUALS.CONFERENCE,
  'DERBY-NIGHT-26': CATEGORY_VISUALS.SPORTS,
  'MACBETH-26': CATEGORY_VISUALS.THEATRE,
  'JAZZ-CELLAR-26': { src: '/images/jazz-live.jpg', alt: 'Musicians performing in an intimate jazz venue' },
  'AI-SUMMIT-26': { src: '/images/conference.jpg', alt: 'A technology summit audience and stage' },
  'COMEDY-CLUB-26': CATEGORY_VISUALS.OTHER,
};

export function visualForEvent(event: { code: string; category?: EventCategory }): EventVisual {
  return CODE_VISUALS[event.code] ?? (event.category ? CATEGORY_VISUALS[event.category] : CATEGORY_VISUALS.CONCERT);
}

export const HERO_VISUAL: EventVisual = {
  src: '/images/hero-concert.jpg',
  alt: 'A live concert crowd under violet and blue stage lights',
};

export const AUTH_VISUAL: EventVisual = {
  src: '/images/concert-purple.jpg',
  alt: 'A performer silhouetted against purple concert lights',
};
