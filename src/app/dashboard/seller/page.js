"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Package,
  Plus,
  ShoppingBag,
  Store,
  Truck,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/components/ListingCard";
import { ORDER_STATUS_STYLES } from "@/components/OrdersList";
import { ChartCard, RevenueAreaChart } from "@/components/analytics/Charts";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const cardClass =
  "flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl";
const statBase =
  "rounded-2xl border border-stone-200 bg-white p-5 shadow-sm";

function StatCard({ Icon, label, value, hint }) {
  return (
    <div className={statBase}>
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-3 truncate text-2xl font-bold sm:text-3xl">{value ?? "…"}</p>
      <p className="mt-0.5 font-semibold">{label}</p>
      {hint ? <p className="text-sm text-stone-500">{hint}</p> : null}
    </div>
  );
}

export default function SellerDashboardPage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    async function load() {
      setError("");
      try {
        const result = await apiFetch("/analytics/seller");
        if (!cancelled) setAnalytics(result.data || null);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load your analytics.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user, reloadKey]);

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

  if (error && !analytics) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <h1 className="text-xl font-bold">Couldn&apos;t load your analytics</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-red-600">{error}</p>
        <Button variant="ghost" size="raw"
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          className="mt-4 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Try again
        </Button>
      </div>
    );
  }

  const revenueEmpty = !analytics?.monthlyRevenue?.some((row) => row.revenue > 0);

  return (
    <div>
      <h1 className="text-2xl font-bold sm:text-3xl">Seller Dashboard</h1>
      <p className="mt-1 text-sm capitalize text-stone-500">
        Status: {user.sellerStatus || "pending"}
        {user.businessName ? ` · ${user.businessName}` : ""}
      </p>

      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

      {!analytics ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-36 rounded-2xl"  />
          ))}
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard Icon={CheckCircle2} label="Active Listings" value={analytics.listings.active} hint="Approved and unsold" />
            <StatCard Icon={Package} label="Pending Listings" value={analytics.listings.pending} hint="Awaiting admin review" />
            <StatCard Icon={XCircle} label="Sold Listings" value={analytics.listings.sold} hint="Completed sales" />
            <StatCard Icon={ShoppingBag} label="Orders Received" value={analytics.ordersReceived} hint="All statuses" />
            <StatCard Icon={CreditCard} label="Sales Revenue" value={formatBDT(analytics.revenue.total)} hint="Paid, not refunded" />
            <StatCard Icon={Truck} label="Pending Shipments" value={analytics.pendingShipments} hint="Confirmed, needs shipping" />
            <StatCard Icon={Store} label="Total Listings" value={analytics.listings.total} hint="Every status" />
          </div>

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
            <ChartCard
              title="Monthly Revenue"
              subtitle="Your paid (not refunded) sales per month (BDT)"
              empty={revenueEmpty}
              emptyText="No paid sales in the last 6 months yet. Approved listings that sell will show up here."
            >
              <RevenueAreaChart data={analytics.monthlyRevenue} />
            </ChartCard>

            <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold">Recent orders</h2>
                <Link href="/dashboard/seller/sales" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
                  All sales <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              {analytics.recentOrders.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-dashed border-stone-300 px-4 py-8 text-center text-sm text-stone-500">
                  No orders received yet.
                </p>
              ) : (
                <ul className="mt-4 flex flex-col gap-2.5">
                  {analytics.recentOrders.map((order) => (
                    <li key={order.id}>
                      <Link
                        href={`/dashboard/user/orders/${order.id}`}
                        className="flex items-center gap-3 rounded-2xl border border-stone-200 p-3 transition hover:border-brand-600/40 hover:shadow-md"
                      >
                        {order.listingImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={order.listingImage} alt="" className="h-11 w-14 shrink-0 rounded-lg object-cover" />
                        ) : (
                          <span className="h-11 w-14 shrink-0 rounded-lg bg-brand-50" />
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{order.listingTitle}</span>
                          <span className="block text-xs text-stone-400">
                            {order.buyerName || "Buyer"} · {formatDate(order.createdAt)}
                          </span>
                        </span>
                        <span className="text-sm font-bold text-brand-700">{formatBDT(order.amount)}</span>
                        <Badge className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${ORDER_STATUS_STYLES[order.status] || ""}`}>
                          {order.status}
                        </Badge>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Link href="/dashboard/seller/listings" className={cardClass}>
              <Store className="h-8 w-8 text-brand-700" />
              <h2 className="mt-3 font-bold">My Listings</h2>
              <p className="mt-1 text-sm text-stone-500">All your listings with status and views. Edit or delete anytime.</p>
            </Link>
            <Link href="/dashboard/seller/listings/create" className={cardClass}>
              <Plus className="h-8 w-8 text-brand-700" />
              <h2 className="mt-3 font-bold">Create Listing</h2>
              <p className="mt-1 text-sm text-stone-500">Post a new item for admin approval and buyers.</p>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
