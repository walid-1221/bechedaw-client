import Link from "next/link";
import { ListOrdered } from "lucide-react";
import MotionReveal from "@/components/MotionReveal";

export default function MyOrdersPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
      <h1 className="text-3xl font-bold">My Orders</h1>
      <MotionReveal className="mt-6">
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
          <ListOrdered className="h-12 w-12 text-brand-700" />
          <h2 className="text-lg font-semibold">No orders yet</h2>
          <p className="max-w-sm text-sm text-stone-500">
            When you buy an item on Bechedaw.com, your orders will appear here.
            Start by browsing what&apos;s available.
          </p>
          <Link
            href="/browse"
            className="mt-2 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Browse listings
          </Link>
        </div>
      </MotionReveal>
    </main>
  );
}
