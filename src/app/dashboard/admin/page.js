"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, FileCheck2, LayoutGrid, Store } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch, publicFetch } from "@/lib/api";

const cardClass =
  "flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl";

export default function AdminDashboardPage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function load() {
      try {
        const [listingsResult, applicationsResult, categoriesResult] = await Promise.all([
          apiFetch("/admin/listings?limit=1"),
          apiFetch("/seller-applications?status=pending&limit=1"),
          publicFetch("/categories"),
        ]);
        if (cancelled) return;
        setStats({
          listings: listingsResult.pagination?.total ?? 0,
          pendingListings:
            (listingsResult.data || []).length >= 0
              ? null
              : 0,
          pendingApplications: applicationsResult.pagination?.total ?? 0,
          categories: (categoriesResult.data || []).length,
        });
        // Pending-listing count via the status filter:
        const pendingListingsResult = await apiFetch("/admin/listings?status=pending&limit=1");
        if (!cancelled) {
          setStats((prev) => ({
            ...(prev || {}),
            pendingListings: pendingListingsResult.pagination?.total ?? 0,
          }));
        }
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load admin stats.");
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (isPending) {
    return <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6"><p className="text-sm text-stone-500">Loading…</p></main>;
  }

  if (!user || user.role !== "admin") {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="mt-3 text-sm text-stone-600">
          This area is for administrators only. Please log in with an admin account.
        </p>
      </main>
    );
  }

  const cards = [
    {
      Icon: Store,
      title: "All Listings",
      value: stats?.listings,
      text: `${stats?.pendingListings ?? "…"} pending approval`,
      href: "/browse",
      linkLabel: "Review on Browse page",
    },
    {
      Icon: FileCheck2,
      title: "Seller Applications",
      value: stats?.pendingApplications,
      text: "Applications waiting for a decision",
      href: "/dashboard/user/become-seller",
      linkLabel: "Open Become a Seller",
    },
    {
      Icon: LayoutGrid,
      title: "Categories",
      value: stats?.categories,
      text: "Categories available for listings",
      href: "/categories",
      linkLabel: "Manage via Categories page",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>
      <p className="mt-2 text-sm text-stone-500">Marketplace overview and quick links.</p>
      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link key={card.title} href={card.href} className={cardClass}>
            <card.Icon className="h-8 w-8 text-brand-700" />
            <p className="mt-4 text-4xl font-bold">{stats && card.value !== null && card.value !== undefined ? card.value : "…"}</p>
            <h2 className="mt-1 font-bold">{card.title}</h2>
            <p className="mt-1 text-sm text-stone-500">{card.text}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
              {card.linkLabel} <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
