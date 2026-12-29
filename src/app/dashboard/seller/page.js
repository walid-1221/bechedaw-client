"use client";

import Link from "next/link";
import { ArrowRight, ListOrdered, Store } from "lucide-react";
import { useSession } from "@/lib/auth-client";

const cardClass =
  "flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl";

export default function SellerDashboardPage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  if (isPending) {
    return <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6"><p className="text-sm text-stone-500">Loading…</p></main>;
  }

  if (!user) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold">Seller Dashboard</h1>
        <p className="mt-3 text-sm text-stone-600">
          Please <Link href="/login" className="underline">log in</Link> to view your seller dashboard.
        </p>
      </main>
    );
  }

  if (user.role !== "seller") {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold">Seller Dashboard</h1>
        <p className="mt-3 max-w-xl text-sm text-stone-600">
          You don&apos;t have a seller account yet. Apply to become a seller and,
          once an admin approves you, your seller dashboard will appear here.
        </p>
        <Link
          href="/dashboard/user/become-seller"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Become a Seller <ArrowRight className="h-4 w-4" />
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
      <h1 className="text-3xl font-bold">Seller Dashboard</h1>
      <p className="mt-2 text-sm capitalize text-stone-500">
        Status: {user.sellerStatus || "pending"}
        {user.businessName ? ` · ${user.businessName}` : ""}
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <Link href="/dashboard/seller/listings" className={cardClass}>
          <Store className="h-8 w-8 text-brand-700" />
          <h2 className="mt-3 font-bold">My Listings</h2>
          <p className="mt-1 text-sm text-stone-500">All your listings with their approval status.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">Go <ArrowRight className="h-4 w-4" /></span>
        </Link>
        <Link href="/dashboard/user/orders" className={cardClass}>
          <ListOrdered className="h-8 w-8 text-brand-700" />
          <h2 className="mt-3 font-bold">My Orders</h2>
          <p className="mt-1 text-sm text-stone-500">Items you have bought as a customer.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">Go <ArrowRight className="h-4 w-4" /></span>
        </Link>
      </div>
    </main>
  );
}
