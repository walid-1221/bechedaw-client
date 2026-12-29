import Link from "next/link";
import { PackageSearch } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-3 px-6 py-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-700">
        <PackageSearch className="h-8 w-8" />
      </span>
      <p className="text-sm font-bold uppercase tracking-widest text-brand-700">
        404
      </p>
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="max-w-md text-sm text-stone-500">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
        Try browsing the latest listings instead.
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <Link
          href="/browse"
          className="rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Browse listings
        </Link>
        <Link
          href="/"
          className="rounded-full border border-stone-300 px-6 py-2.5 text-sm font-semibold transition hover:border-brand-600 hover:text-brand-800"
        >
          Go home
        </Link>
      </div>
    </main>
  );
}
