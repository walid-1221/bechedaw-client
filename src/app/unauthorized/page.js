import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export const metadata = {
  title: "Unauthorized — Bechedaw.com",
  description: "You don't have access to this page.",
};

export default function UnauthorizedPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-3 px-6 py-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
        <ShieldAlert className="h-8 w-8" />
      </span>
      <h1 className="text-3xl font-bold">Unauthorized</h1>
      <p className="max-w-md text-sm text-stone-500">
        You don&apos;t have permission to view this page. It may be restricted to a
        specific role (buyer, approved seller, or admin), or you may need to log
        in with the right account.
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <Link
          href="/login"
          className="rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Log in
        </Link>
        <Link
          href="/browse"
          className="rounded-full border border-stone-300 px-6 py-2.5 text-sm font-semibold transition hover:border-brand-600 hover:text-brand-800"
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
