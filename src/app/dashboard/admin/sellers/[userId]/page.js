"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, PackageSearch, TrendingUp } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/components/ListingCard";
import UserActions, { roleBadgeClass, roleText } from "@/components/UserActions";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminSellerDetailsPage() {
  const params = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const result = await apiFetch(`/admin/users/${params.userId}`);
        if (!cancelled) setData(result.data || null);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load this seller.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [params.userId]);

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
        <PackageSearch className="h-12 w-12 text-brand-700" />
        <h1 className="text-lg font-semibold">Couldn&apos;t load this seller</h1>
        <p className="max-w-sm text-sm text-red-600">{error}</p>
        <Link href="/dashboard/admin/sellers" className="mt-1 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600">
          Back to sellers
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-9 w-56 rounded"  />
        <Skeleton className="h-64 rounded-3xl"  />
      </div>
    );
  }

  const { user, stats } = data;

  const statCards = [
    { label: "Listings", value: stats.listings },
    { label: "Sales (orders)", value: stats.salesOrders },
    { label: "Purchases as buyer", value: stats.buyerOrders },
    { label: "Applications", value: stats.applications },
  ];

  return (
    <div>
      <Link href="/dashboard/admin/sellers" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to sellers
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        {user.profileImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.profileImage} alt="" className="h-20 w-20 rounded-full object-cover ring-2 ring-brand-100" />
        ) : (
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-700 text-2xl font-bold text-white">
            {(user.name || "?").slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold">{user.name}</h1>
          <p className="truncate text-sm text-stone-500">{user.email}</p>
          <p className="text-sm text-stone-500">{user.businessName || "No business name"} · Joined {formatDate(user.createdAt)}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${roleBadgeClass(user)}`}>{roleText(user)}</span>
            {user.sellerSuspended ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                Suspended{user.sellerSuspendedReason ? `: ${user.sellerSuspendedReason}` : ""}
              </span>
            ) : null}
            {user.isBanned ? (
              <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">Banned</span>
            ) : null}
          </div>
          {user.businessDescription ? (
            <p className="mt-2 max-w-xl text-sm text-stone-600">{user.businessDescription}</p>
          ) : null}
        </div>
        <UserActions user={user} onUpdated={(updated) => setData((prev) => (prev ? { ...prev, user: updated } : prev))} />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <p className="text-3xl font-bold">{card.value}</p>
            <p className="mt-1 text-sm text-stone-500">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Link href={`/dashboard/admin/sellers/${user.id}/listings`} className="flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
          <PackageSearch className="h-8 w-8 text-brand-700" />
          <h2 className="mt-3 font-bold">Seller Listings</h2>
          <p className="mt-1 text-sm text-stone-500">Every listing this seller has submitted, by status.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">View listings <ArrowRight className="h-4 w-4" /></span>
        </Link>
        <Link href={`/dashboard/admin/sellers/${user.id}/sales`} className="flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
          <TrendingUp className="h-8 w-8 text-brand-700" />
          <h2 className="mt-3 font-bold">Seller Sales</h2>
          <p className="mt-1 text-sm text-stone-500">Orders received for this seller&apos;s listings.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">View sales <ArrowRight className="h-4 w-4" /></span>
        </Link>
      </div>
    </div>
  );
}
