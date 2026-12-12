import type {
  AuthResponse,
  BookingItem,
  EventCategory,
  EventInput,
  EventItem,
  EventPage,
} from './types';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// Dispatched when an authenticated request is rejected, so the session provider can clear the stale token.
export const UNAUTHORIZED_EVENT = 'offscript:unauthorized';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  token?: string;
}

interface ErrorEnvelope {
  error?: { code?: string; message?: string; details?: unknown };
}

export type EventSearchParams = {
  q?: string;
  category?: EventCategory;
  from?: string;
  to?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: 'startsAt' | 'ticketPrice' | 'name';
  order?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
};

export type CreateEventInput = EventInput & { availableSeats: number };

// Only the public NEXT_PUBLIC_API_URL is read here; the API never receives frontend secrets.
export function getApiBaseUrl(): string | null {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  return process.env.NODE_ENV === 'development' ? 'http://localhost:4000' : null;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new ApiError(
      0,
      'API_NOT_CONFIGURED',
      'The OFFSCRIPT API is not configured. Set NEXT_PUBLIC_API_URL to the API origin.',
    );
  }

  const { method = 'GET', body, token } = options;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      cache: 'no-store',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Cannot reach the OFFSCRIPT API. Check your connection and try again.');
  }

  if (response.status === 204) return undefined as T;

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const envelope = (payload ?? {}) as ErrorEnvelope;
    if (response.status === 401 && token && typeof window !== 'undefined') {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    throw new ApiError(
      response.status,
      envelope.error?.code ?? 'HTTP_ERROR',
      envelope.error?.message ?? `The request failed with status ${response.status}.`,
      envelope.error?.details,
    );
  }

  return payload as T;
}

function buildQueryString(params: EventSearchParams): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') query.set(key, String(value));
  }
  return query.toString();
}

export function register(email: string, password: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/register', { method: 'POST', body: { email, password } });
}

export function login(email: string, password: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/login', { method: 'POST', body: { email, password } });
}

export async function searchEvents(params: EventSearchParams, token: string): Promise<EventPage> {
  const query = buildQueryString(params);
  return apiRequest<EventPage>(`/api/events/search${query ? `?${query}` : ''}`, { token });
}

export async function getEvent(id: string, token: string): Promise<EventItem> {
  const { event } = await apiRequest<{ event: EventItem }>(`/api/events/${encodeURIComponent(id)}`, { token });
  return event;
}

export async function createEvent(input: CreateEventInput, token: string): Promise<EventItem> {
  const { event } = await apiRequest<{ event: EventItem }>('/api/events', { method: 'POST', body: input, token });
  return event;
}

export async function updateEvent(id: string, input: EventInput, token: string): Promise<EventItem> {
  const { event } = await apiRequest<{ event: EventItem }>(`/api/events/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: input,
    token,
  });
  return event;
}

export function deleteEvent(id: string, token: string): Promise<void> {
  return apiRequest<void>(`/api/events/${encodeURIComponent(id)}`, { method: 'DELETE', token });
}

export async function addSeats(id: string, seats: number, token: string): Promise<EventItem> {
  const { event } = await apiRequest<{ event: EventItem }>(`/api/events/${encodeURIComponent(id)}/add-seats`, {
    method: 'POST',
    body: { seats },
    token,
  });
  return event;
}

export async function bookTickets(eventId: string, tickets: number, token: string): Promise<BookingItem> {
  const { booking } = await apiRequest<{ booking: BookingItem }>(
    `/api/events/${encodeURIComponent(eventId)}/book`,
    { method: 'POST', body: { tickets }, token },
  );
  return booking;
}

export async function listMyBookings(token: string): Promise<BookingItem[]> {
  const { data } = await apiRequest<{ data: BookingItem[] }>('/api/bookings/me', { token });
  return data;
}

export async function cancelBooking(bookingId: string, token: string): Promise<BookingItem> {
  const { booking } = await apiRequest<{ booking: BookingItem }>(
    `/api/bookings/${encodeURIComponent(bookingId)}/cancel`,
    { method: 'POST', token },
  );
  return booking;
}
