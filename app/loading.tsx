export default function Loading() {
  return (
    <div role="status" aria-busy="true" className="space-y-6">
      <span className="sr-only">Loading…</span>

      <div aria-hidden="true" className="space-y-2">
        <div className="h-8 w-40 animate-pulse rounded bg-gray-800" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded bg-gray-800" />
      </div>

      <div aria-hidden="true" className="flex flex-wrap items-center gap-2">
        <div className="h-6 w-14 animate-pulse rounded-full bg-gray-800" />
        <div className="h-6 w-16 animate-pulse rounded-full bg-gray-800" />
        <div className="h-6 w-16 animate-pulse rounded-full bg-gray-800" />
        <div className="h-6 w-20 animate-pulse rounded-full bg-gray-800" />
      </div>

      <div aria-hidden="true" className="flex flex-col gap-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-xl border border-gray-800 bg-gray-900/60 p-4">
            <div className="mb-3 h-4 w-16 animate-pulse rounded-full bg-gray-800" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-gray-800" />
            <div className="mt-2 h-4 w-1/2 animate-pulse rounded bg-gray-800" />
            <div className="mt-4 h-24 w-full animate-pulse rounded bg-gray-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
