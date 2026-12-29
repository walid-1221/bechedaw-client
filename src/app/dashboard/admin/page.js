"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CreditCard, FileCheck2, LayoutGrid, ShoppingBag, Star, Store, Users } from "lucide-react";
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
        const [
          listingsResult,
          pendingListingsResult,
          applicationsResult,
          categoriesResult,
          ordersResult,
          transactionsResult,
          usersResult,
          reviewsResult,
        ] = await Promise.all([
          apiFetch("/admin/listings?limit=1"),
          apiFetch("/admin/listings?status=pending&limit=1"),
          apiFetch("/seller-applications?status=pending&limit=1"),
          publicFetch("/categories"),
          apiFetch("/admin/orders?limit=1"),
          apiFetch("/admin/transactions?limit=1"),
          apiFetch("/admin/users?limit=1"),
          publicFetch("/reviews?limit=1"),
        ]);
        if (!cancelled) {
          setStats({
            listings: listingsResult.pagination?.total ?? 0,
            pendingListings: pendingListingsResult.pagination?.total ?? 0,
            pendingApplications: applicationsResult.pagination?.total ?? 0,
            categories: (categoriesResult.data || []).length,
            orders: ordersResult.pagination?.total ?? 0,
            transactions: transactionsResult.pagination?.total ?? 0,
            users: usersResult.pagination?.total ?? 0,
            reviews: reviewsResult.pagination?.total ?? 0,
          });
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
    return <p className="text-sm text-stone-500">Loading…</p>;
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="mt-2 text-sm text-stone-600">
          This area is for administrators only. Please log in with an admin account.
        </p>
      </div>
    );
  }

  const cards = [
    {
      Icon: Store,
      title: "Listings",
      value: stats?.listings,
      text: `${stats ? stats.pendingListings : "…"} pending approval`,
      href: "/dashboard/admin/listings",
      linkLabel: "Moderate listings",
    },
    {
      Icon: FileCheck2,
      title: "Seller Applications",
      value: stats?.pendingApplications,
      text: "Applications waiting for a decision",
      href: "/dashboard/admin/seller-applications",
      linkLabel: "Review applications",
    },
    {
      Icon: LayoutGrid,
      title: "Categories",
      value: stats?.categories,
      text: "Categories available for listings",
      href: "/dashboard/admin/categories",
      linkLabel: "Manage categories",
    },
    {
      Icon: Users,
      title: "Sellers & Users",
      value: null,
      text: "Approve pending sellers or promote buyers",
      href: "/dashboard/admin/sellers",
      linkLabel: "Manage sellers",
    },
    {
      Icon: ShoppingBag,
      title: "Orders",
      value: stats?.orders,
      text: "All marketplace orders and refunds",
      href: "/dashboard/admin/orders",
      linkLabel: "View orders",
    },
    {
      Icon: CreditCard,
      title: "Transactions",
      value: stats?.transactions,
      text: "Stripe payments across the marketplace",
      href: "/dashboard/admin/transactions",
      linkLabel: "View transactions",
    },
    {
      Icon: Users,
      title: "Users",
      value: stats?.users,
      text: "Search accounts, ban/unban, promote sellers",
      href: "/dashboard/admin/users",
      linkLabel: "Manage users",
    },
    {
      Icon: Star,
      title: "Reviews",
      value: stats?.reviews,
      text: "Buyer reviews awaiting moderation",
      href: "/dashboard/admin/reviews",
      linkLabel: "Moderate reviews",
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold sm:text-3xl">Admin Dashboard</h1>
      <p className="mt-1 text-sm text-stone-500">Marketplace overview and quick links.</p>
      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <Link key={card.title} href={card.href} className={cardClass}>
            <card.Icon className="h-8 w-8 text-brand-700" />
            {card.value !== null ? (
              <p className="mt-4 text-4xl font-bold">{stats ? card.value : "…"}</p>
            ) : (
              <p className="mt-4 text-4xl font-bold">—</p>
            )}
            <h2 className="mt-1 font-bold">{card.title}</h2>
            <p className="mt-1 text-sm text-stone-500">{card.text}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
              {card.linkLabel} <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
