import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "DigitalDash",
  description: "Videos, links and write-ups.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <header className="border-b border-gray-800">
          <div className="mx-auto flex max-w-3xl items-center px-4 py-4">
            <Link href="/" className="text-lg font-semibold tracking-tight text-white">
              DigitalDash
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
