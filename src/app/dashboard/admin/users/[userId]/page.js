"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, PackageSearch } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/components/ListingCard";
import UserActions, { roleBadgeClass, roleText } from "@/components/UserActions";
import { ORDER_STATUS_STYLES } from "@/components/OrdersList";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

function OrderRow({ order }) {
  return (
    <li className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm">
      {order.listingImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={order.listingImage} alt="" className="h-12 w-16 shrink-0 rounded-lg object-cover" />
      ) : (
        <span className="h-12 w-16 shrink-0 rounded-lg bg-brand-50" />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{order.listingTitle}</p>
        <p className="text-xs text-stone-400">{formatDate(order.createdAt)} · {order.transactionId}</p>
      </div>
      <span className="text-sm font-bold text-brand-700">{formatBDT(order.amount)}</span>
      <Badge className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${ORDER_STATUS_STYLES[order.status] || ""}`}>
        {order.status}
      </Badge>
      <Link
        href={`/dashboard/user/orders/${order.id}`}
        className="rounded-full border border-stone-300 px-3 py-1.5 text-xs font-semibold transition hover:border-brand-600 hover:text-brand-800"
      >
        View order
      </Link>
    </li>
  );
}

export default function AdminUserDetailsPage() {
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
        if (!cancelled) setError(err.message || "Could not load this user.");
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
        <h1 className="text-lg font-semibold">Couldn&apos;t load this user</h1>
        <p className="max-w-sm text-sm text-red-600">{error}</p>
        <Link href="/dashboard/admin/users" className="mt-1 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600">
          Back to users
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

  const { user, stats, recentBuyerOrders, recentSellerOrders } = data;

  const statCards = [
    { label: "Orders as buyer", value: stats.buyerOrders },
    { label: "Sales as seller", value: stats.salesOrders },
    { label: "Listings", value: stats.listings },
    { label: "Applications", value: stats.applications },
  ];

  return (
    <div>
      <Link href="/dashboard/admin/users" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to users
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
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${roleBadgeClass(user)}`}>{roleText(user)}</span>
            {user.isBanned ? (
              <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">Banned{user.banReason ? `: ${user.banReason}` : ""}</span>
            ) : null}
            {user.sellerSuspended ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                Seller suspended{user.sellerSuspendedReason ? `: ${user.sellerSuspendedReason}` : ""}
              </span>
            ) : null}
          </div>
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

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="font-bold">Profile</h2>
          <dl className="mt-3 flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-stone-500">Phone</dt><dd className="font-medium">{user.phone || "—"}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-stone-500">Address</dt><dd className="text-right font-medium">{user.address || "—"}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-stone-500">Business</dt><dd className="font-medium">{user.businessName || "—"}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-stone-500">Wishlist items</dt><dd className="font-medium">{user.wishlist?.length || 0}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-stone-500">Email verified</dt><dd className="font-medium">{user.emailVerified ? "Yes" : "No"}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-stone-500">Joined</dt><dd className="font-medium">{formatDate(user.createdAt)}</dd></div>
          </dl>
          {user.businessDescription ? (
            <p className="mt-3 border-t border-stone-100 pt-3 text-sm text-stone-600">{user.businessDescription}</p>
          ) : null}
        </section>

        <section className="flex flex-col gap-6">
          <div>
            <h2 className="font-bold">Recent purchases (as buyer)</h2>
            {recentBuyerOrders.length === 0 ? (
              <p className="mt-3 rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-8 text-center text-sm text-stone-500">No orders as a buyer yet.</p>
            ) : (
              <ul className="mt-3 flex flex-col gap-2.5">
                {recentBuyerOrders.map((order) => <OrderRow key={order.id} order={order} />)}
              </ul>
            )}
          </div>
          <div>
            <h2 className="font-bold">Recent sales (as seller)</h2>
            {recentSellerOrders.length === 0 ? (
              <p className="mt-3 rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-8 text-center text-sm text-stone-500">No sales yet.</p>
            ) : (
              <ul className="mt-3 flex flex-col gap-2.5">
                {recentSellerOrders.map((order) => <OrderRow key={order.id} order={order} />)}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
