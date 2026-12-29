"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Eye, ListOrdered, Plus, Store, XCircle } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

export default function SellerDashboardPage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const [listings, setListings] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    async function load() {
      try {
        const result = await apiFetch("/my-listings?limit=100");
        if (!cancelled) setListings(result.data || []);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load your listings.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (isPending) {
    return <p className="text-sm text-stone-500">Loading…</p>;
  }

  if (!user || user.role !== "seller") {
    return (
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Seller Dashboard</h1>
        <p className="mt-2 max-w-xl text-sm text-stone-600">
          You don&apos;t have a seller account yet. Apply to become a seller and,
          once an admin approves you, your seller dashboard will appear here.
        </p>
        <Link
          href="/dashboard/user/become-seller"
          className="mt-5 inline-flex rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Become a Seller
        </Link>
      </div>
    );
  }

  const counts = {
    pending: listings?.filter((l) => l.status === "pending").length || 0,
    approved: listings?.filter((l) => l.status === "approved").length || 0,
    rejected: listings?.filter((l) => l.status === "rejected").length || 0,
    views: (listings || []).reduce((sum, l) => sum + (l.views || 0), 0),
  };

  const cards = [
    { Icon: Clock, label: "Pending", value: counts.pending, suffix: "awaiting review" },
    { Icon: CheckCircle2, label: "Approved / Live", value: counts.approved, suffix: "visible publicly" },
    { Icon: XCircle, label: "Rejected", value: counts.rejected, suffix: "needs changes" },
    { Icon: Eye, label: "Total views", value: counts.views, suffix: "across all listings" },
  ];

  const cardClass =
    "flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm";

  return (
    <div>
      <h1 className="text-2xl font-bold sm:text-3xl">Seller Dashboard</h1>
      <p className="mt-1 text-sm capitalize text-stone-500">
        Status: {user.sellerStatus || "pending"}
        {user.businessName ? ` · ${user.businessName}` : ""}
      </p>

      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className={cardClass}>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">
              <card.Icon className="h-5 w-5" />
            </span>
            <p className="mt-3 text-3xl font-bold">
              {listings === null && !error ? "…" : card.value}
            </p>
            <p className="font-semibold">{card.label}</p>
            <p className="text-sm text-stone-500">{card.suffix}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link href="/dashboard/seller/listings" className={`${cardClass} transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}>
          <Store className="h-8 w-8 text-brand-700" />
          <h2 className="mt-3 font-bold">My Listings</h2>
          <p className="mt-1 text-sm text-stone-500">All your listings with status and views. Edit or delete anytime.</p>
        </Link>
        <Link href="/dashboard/seller/create-listing" className={`${cardClass} transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}>
          <Plus className="h-8 w-8 text-brand-700" />
          <h2 className="mt-3 font-bold">Create Listing</h2>
          <p className="mt-1 text-sm text-stone-500">Post a new item for admin approval and buyers.</p>
        </Link>
        <Link href="/dashboard/user/orders" className={`${cardClass} transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}>
          <ListOrdered className="h-8 w-8 text-brand-700" />
          <h2 className="mt-3 font-bold">My Orders</h2>
          <p className="mt-1 text-sm text-stone-500">Items you have bought as a customer.</p>
        </Link>
        <Link href="/dashboard/user/become-seller" className={`${cardClass} transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}>
          <CheckCircle2 className="h-8 w-8 text-brand-700" />
          <h2 className="mt-3 font-bold">Seller Application</h2>
          <p className="mt-1 text-sm text-stone-500">View your application and decision notifications.</p>
        </Link>
      </div>
    </div>
  );
}
