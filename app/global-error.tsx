"use client";

import { useEffect } from "react";
import Link from "next/link";
import "./globals.css";

export default function GlobalError({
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
    <html lang="en">
      <body className="min-h-screen bg-gray-950 text-gray-100">
        <main className="mx-auto flex max-w-3xl flex-col items-start gap-4 px-4 py-6">
          <h1 className="text-2xl font-semibold tracking-tight text-white">Something went wrong</h1>
          <p className="break-words text-sm text-gray-400">
            A critical error occurred while rendering this page.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex min-h-10 items-center rounded-md border border-gray-700 bg-gray-800 px-3 text-sm font-medium text-gray-200 transition-colors hover:bg-gray-700"
            >
              Try again
            </button>
            <Link href="/" className="text-sky-300 underline">
              Back to feed
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
