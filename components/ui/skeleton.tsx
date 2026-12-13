const shimmer = 'animate-pulse rounded-2xl bg-lavender';

export function EventGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
      <span className="sr-only">Loading events</span>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} aria-hidden="true" className="card-shadow overflow-hidden rounded-[1.75rem] border border-line bg-white">
          <div className="h-48 animate-pulse bg-lilac/50" />
          <div className="flex flex-col gap-4 p-5">
            <div className={`h-6 w-3/4 ${shimmer}`} />
            <div className={`h-4 w-1/2 ${shimmer}`} />
            <div className="mt-2 flex items-center justify-between">
              <div className={`h-7 w-20 ${shimmer}`} />
              <div className={`h-10 w-28 rounded-full ${shimmer}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
