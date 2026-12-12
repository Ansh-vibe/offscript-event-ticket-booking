// Mirrors the Express API response shapes (backend/src/dto/mappers.ts).
// Money fields are decimal strings such as "45.00" so no floating-point value ever reaches the UI.

export const EVENT_CATEGORIES = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE', 'OTHER'] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export type UserRole = 'USER' | 'ADMIN';
export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface SessionUser {
  id: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthResponse {
  user: SessionUser;
  accessToken: string;
}

export interface EventItem {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  ticketPrice: string;
  availableSeats: number;
  createdAt: string;
  updatedAt: string;
}

export interface EventInput {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  ticketPrice: string;
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface EventPage {
  data: EventItem[];
  pagination: Pagination;
}

export interface BookingItem {
  id: string;
  status: BookingStatus;
  tickets: number;
  ticketPrice: string;
  totalPrice: string;
  bookedAt: string;
  cancelledAt: string | null;
  event: {
    id: string;
    code: string;
    name: string;
    venue: string;
    startsAt: string;
  };
}
