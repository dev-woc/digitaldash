export default function Loading() {
  return (
    <div role="status" aria-busy="true" className="space-y-6">
      <span className="sr-only">Loading…</span>

      <div aria-hidden="true" className="space-y-2">
        <div className="h-8 w-40 animate-pulse rounded bg-gray-800" />
        <div className="h-4 w-56 max-w-full animate-pulse rounded bg-gray-800" />
      </div>

      <ul aria-hidden="true" className="grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="h-full">
            <div className="flex h-full flex-col rounded-xl border border-gray-800 bg-gray-900/60 p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <div className="h-5 w-32 animate-pulse rounded bg-gray-800" />
                <div className="h-5 w-14 animate-pulse rounded-full bg-gray-800" />
              </div>

              <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-gray-800" />

              <div className="mt-auto flex flex-wrap gap-2 pt-3">
                <div className="h-10 w-20 animate-pulse rounded-md bg-gray-800" />
                <div className="h-10 w-16 animate-pulse rounded-md bg-gray-800" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
