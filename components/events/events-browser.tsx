'use client';

import { useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import useSWR from 'swr';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { SelectField, TextField } from '@/components/ui/field';
import { SearchIcon, SparklesIcon } from '@/components/ui/icons';
import { EventGridSkeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import { EventCard } from '@/components/events/event-card';
import { useSession } from '@/hooks/use-session';
import { ApiError, searchEvents, type EventSearchParams } from '@/lib/api';
import { EVENT_CATEGORY_OPTIONS } from '@/lib/event-form';
import type { EventCategory, EventPage } from '@/lib/types';

const PAGE_SIZE = 9;
const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/;

const SORT_OPTIONS = {
  soonest: { label: 'Soonest first', sort: 'startsAt', order: 'asc' },
  priceAsc: { label: 'Price: low to high', sort: 'ticketPrice', order: 'asc' },
  priceDesc: { label: 'Price: high to low', sort: 'ticketPrice', order: 'desc' },
  name: { label: 'Name, A to Z', sort: 'name', order: 'asc' },
} as const;

type SortKey = keyof typeof SORT_OPTIONS;

interface Filters {
  q: string;
  category: EventCategory | '';
  from: string;
  to: string;
  minPrice: string;
  maxPrice: string;
  sortKey: SortKey;
  page: number;
}

const CATEGORY_PILLS: { label: string; value: EventCategory | '' }[] = [
  { label: 'All', value: '' },
  { label: 'Music', value: 'CONCERT' },
  { label: 'Sports', value: 'SPORTS' },
  { label: 'Tech', value: 'CONFERENCE' },
  { label: 'Arts', value: 'THEATRE' },
  { label: 'Comedy', value: 'OTHER' },
];

function initialFilters(searchParams: URLSearchParams): Filters {
  const categoryParam = searchParams.get('category');
  const category = EVENT_CATEGORY_OPTIONS.some((option) => option.value === categoryParam)
    ? (categoryParam as EventCategory)
    : '';
  return {
    q: searchParams.get('q') ?? '',
    category,
    from: '',
    to: '',
    minPrice: '',
    maxPrice: '',
    sortKey: 'soonest',
    page: 1,
  };
}

function findFilterError(filters: Filters): string | null {
  if (filters.from && filters.to && filters.from > filters.to) {
    return 'The "from" date must be on or before the "to" date.';
  }
  if (filters.minPrice && !PRICE_PATTERN.test(filters.minPrice.trim())) {
    return 'Minimum price must be an amount such as 500 or 499.99.';
  }
  if (filters.maxPrice && !PRICE_PATTERN.test(filters.maxPrice.trim())) {
    return 'Maximum price must be an amount such as 5000 or 4999.50.';
  }
  if (filters.minPrice && filters.maxPrice && Number(filters.minPrice) > Number(filters.maxPrice)) {
    return 'Minimum price must not be higher than maximum price.';
  }
  return null;
}

function toSearchParams(filters: Filters): EventSearchParams {
  const sort = SORT_OPTIONS[filters.sortKey];
  return {
    q: filters.q.trim() || undefined,
    category: filters.category || undefined,
    from: filters.from || undefined,
    to: filters.to || undefined,
    minPrice: filters.minPrice.trim() || undefined,
    maxPrice: filters.maxPrice.trim() || undefined,
    sort: sort.sort,
    order: sort.order,
    page: filters.page,
    pageSize: PAGE_SIZE,
  };
}

export function EventsBrowser() {
  const { token } = useSession();
  const searchParams = useSearchParams();
  const [draft, setDraft] = useState<Filters>(() => initialFilters(searchParams));
  const [applied, setApplied] = useState<Filters>(() => initialFilters(searchParams));
  const [filterError, setFilterError] = useState<string | null>(null);

  const params = toSearchParams(applied);
  const { data, error, isLoading, isValidating, mutate } = useSWR<EventPage, ApiError>(
    token ? (['events-search', params, token] as const) : null,
    ([, search, accessToken]: readonly ['events-search', EventSearchParams, string]) =>
      searchEvents(search, accessToken),
  );

  function handleApply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextError = findFilterError(draft);
    setFilterError(nextError);
    if (!nextError) setApplied({ ...draft, page: 1 });
  }

  function handleReset() {
    const reset = initialFilters(new URLSearchParams());
    setDraft(reset);
    setApplied(reset);
    setFilterError(null);
  }

  function handleCategoryChange(category: EventCategory | '') {
    setDraft((current) => ({ ...current, category }));
    setApplied((current) => ({ ...current, category, page: 1 }));
  }

  function handleSortChange(sortKey: SortKey) {
    setDraft((current) => ({ ...current, sortKey }));
    setApplied((current) => ({ ...current, sortKey, page: 1 }));
  }

  function goToPage(page: number) {
    setApplied((current) => ({ ...current, page }));
  }

  function renderResults() {
    if (error) {
      return (
        <StatePanel
          tone="error"
          title="We could not load events"
          description={error.message}
          action={
            <Button variant="outline" onClick={() => mutate()}>
              Try again
            </Button>
          }
        />
      );
    }
    if (isLoading || !data) return <EventGridSkeleton count={PAGE_SIZE} />;
    if (data.data.length === 0) {
      return (
        <StatePanel
          title="No events match these filters"
          description="Try a wider date range or clear a filter."
          action={
            <Button variant="outline" onClick={handleReset}>
              Clear filters
            </Button>
          }
        />
      );
    }

    const { page, totalPages, total } = data.pagination;
    return (
      <>
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {data.data.map((event) => (
            <li key={event.id}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
        <nav
          aria-label="Pagination"
          className="card-shadow mt-10 flex flex-wrap items-center justify-between gap-4 rounded-full border border-line bg-white px-4 py-3"
        >
          <Button variant="outline" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
            Previous
          </Button>
          <p className="text-sm font-medium text-muted">
            Page {page} of {Math.max(totalPages, 1)} ({total} events)
          </p>
          <Button variant="outline" disabled={page >= totalPages} onClick={() => goToPage(page + 1)}>
            Next
          </Button>
        </nav>
      </>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5" aria-label="Filter by category">
        {CATEGORY_PILLS.map((pill) => {
          const active = applied.category === pill.value;
          return (
            <button
              key={pill.label}
              type="button"
              aria-pressed={active}
              onClick={() => handleCategoryChange(pill.value)}
              className={`min-h-11 rounded-full px-5 text-sm font-bold transition duration-300 hover:-translate-y-0.5 ${
                active
                  ? 'btn-gradient text-white'
                  : 'border border-line bg-white text-violet-dark shadow-sm hover:border-lilac hover:bg-lavender'
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      <div className="mt-7 grid items-start gap-8 lg:grid-cols-[19rem_1fr]">
        <form
          aria-labelledby="filters-heading"
          noValidate
          onSubmit={handleApply}
          className="card-shadow flex flex-col gap-5 rounded-[1.75rem] border border-line bg-white p-6 lg:sticky lg:top-28"
        >
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-violet">
              <SparklesIcon className="h-4 w-4" /> Refine your night
            </p>
            <h2 id="filters-heading" className="mt-2 text-2xl font-bold">
              Find events
            </h2>
          </div>

          <TextField
            label="Name or venue"
            type="search"
            name="q"
            placeholder="Search events by name, venue..."
            value={draft.q}
            onChange={(event) => setDraft((current) => ({ ...current, q: event.target.value }))}
          />

          <SelectField
            label="Category"
            name="category"
            value={draft.category}
            onChange={(event) =>
              setDraft((current) => ({ ...current, category: event.target.value as EventCategory | '' }))
            }
          >
            <option value="">All categories</option>
            {EVENT_CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-sm font-semibold">Date range</legend>
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="From"
                type="date"
                name="from"
                value={draft.from}
                onChange={(event) => setDraft((current) => ({ ...current, from: event.target.value }))}
              />
              <TextField
                label="To"
                type="date"
                name="to"
                value={draft.to}
                onChange={(event) => setDraft((current) => ({ ...current, to: event.target.value }))}
              />
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-sm font-semibold">Ticket price</legend>
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="Minimum"
                inputMode="decimal"
                name="minPrice"
                placeholder="500.00"
                value={draft.minPrice}
                onChange={(event) => setDraft((current) => ({ ...current, minPrice: event.target.value }))}
              />
              <TextField
                label="Maximum"
                inputMode="decimal"
                name="maxPrice"
                placeholder="5000.00"
                value={draft.maxPrice}
                onChange={(event) => setDraft((current) => ({ ...current, maxPrice: event.target.value }))}
              />
            </div>
          </fieldset>

          {filterError ? <Alert tone="error">{filterError}</Alert> : null}

          <div className="flex flex-wrap gap-3">
            <Button type="submit" variant="primary" className="flex-1">
              <SearchIcon className="h-4 w-4" />
              Apply filters
            </Button>
            <Button variant="ghost" onClick={handleReset}>
              Reset
            </Button>
          </div>
        </form>

        <section aria-labelledby="results-heading" className="min-w-0">
          <div className="card-shadow mb-7 flex flex-wrap items-end justify-between gap-4 rounded-[1.75rem] border border-line bg-white px-6 py-5">
            <div>
              <h2 id="results-heading" className="text-2xl font-bold">
                Upcoming events
              </h2>
              <p className="mt-1 text-sm text-muted" aria-live="polite">
                {data ? `${data.pagination.total} upcoming ${data.pagination.total === 1 ? 'event' : 'events'}` : 'Loading listings'}
                {isValidating && data ? ' · updating' : ''}
              </p>
            </div>
            <SelectField
              label="Sort by"
              name="sort"
              value={applied.sortKey}
              onChange={(event) => handleSortChange(event.target.value as SortKey)}
              className="sm:w-56"
            >
              {(Object.keys(SORT_OPTIONS) as SortKey[]).map((key) => (
                <option key={key} value={key}>
                  {SORT_OPTIONS[key].label}
                </option>
              ))}
            </SelectField>
          </div>
          {renderResults()}
        </section>
      </div>
    </div>
  );
}
