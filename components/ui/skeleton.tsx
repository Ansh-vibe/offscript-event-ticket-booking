const shimmer = 'animate-pulse rounded-card bg-line';

export function EventGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
      <span className="sr-only">Loading events</span>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} aria-hidden="true" className="flex flex-col gap-4 border border-line bg-surface p-6">
          <div className={`h-3 w-24 ${shimmer}`} />
          <div className={`h-7 w-3/4 ${shimmer}`} />
          <div className={`h-4 w-1/2 ${shimmer}`} />
          <div className={`mt-auto h-4 w-full ${shimmer}`} />
        </div>
      ))}
    </div>
  );
}
