"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="space-y-4">
      <div role="alert" className="rounded-lg border border-red-800 bg-red-950/50 p-4 text-sm text-red-200">
        Something went wrong loading this page.
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex min-h-10 items-center rounded-md bg-sky-500 px-3 text-sm font-medium text-gray-950 transition-colors hover:bg-sky-400"
        >
          Try again
        </button>
        <Link href="/" className="break-words text-sky-300 underline">
          Back to feed
        </Link>
      </div>
    </div>
  );
}
