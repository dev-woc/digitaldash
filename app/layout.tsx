import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "DigitalDash",
  description: "Videos, links and write-ups.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-md focus:bg-sky-500 focus:px-4 focus:text-gray-950 focus:font-medium"
        >
          Skip to content
        </a>
        <header className="border-b border-gray-800">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-2">
            <Link
              href="/"
              className="text-lg font-semibold tracking-tight text-white inline-flex min-h-11 items-center px-2 -mx-2"
            >
              DigitalDash
            </Link>
            <SiteNav />
          </div>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-6 focus:outline-none">
          {children}
        </main>
      </body>
    </html>
  );
}
