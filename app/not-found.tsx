import Link from "next/link";

export const metadata = { title: "Not found · DigitalDash" };

export default function NotFound() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Page not found</h1>
        <p className="break-words text-sm text-gray-400">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-2">
        <Link href="/" className="break-words text-sky-300 underline">
          Back to feed
        </Link>
        <Link href="/projects" className="break-words text-sky-300 underline">
          See projects
        </Link>
      </div>
    </div>
  );
}
