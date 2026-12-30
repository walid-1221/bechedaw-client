"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  LayoutGrid,
  Package,
  ShoppingBag,
  Star,
  Store,
  Users,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/components/ListingCard";
import {
  ApprovalBarChart,
  CategoryBarChart,
  ChartCard,
  RevenueAreaChart,
  TrendLineChart,
} from "@/components/analytics/Charts";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const cardClass =
  "flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl";

function StatCard({ Icon, label, value, hint }) {
  return (
    <div className={cardClass}>
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-3 text-3xl font-bold">{value ?? "…"}</p>
      <p className="mt-0.5 font-semibold">{label}</p>
      {hint ? <p className="text-sm text-stone-500">{hint}</p> : null}
    </div>
  );
}

export default function AdminDashboardPage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const [analytics, setAnalytics] = useState(null);
  const [transactionsTotal, setTransactionsTotal] = useState(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    async function load() {
      setError("");
      try {
        const [analyticsResult, transactionsResult] = await Promise.all([
          apiFetch("/analytics/admin"),
          apiFetch("/admin/transactions?limit=1"),
        ]);
        if (cancelled) return;
        setAnalytics(analyticsResult.data || null);
        setTransactionsTotal(transactionsResult.pagination?.total ?? 0);
      } catch (err) {
        if (cancelled) return;
        setError(err.message || "Could not load analytics.");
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

  if (error && !analytics) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <h1 className="text-xl font-bold">Couldn&apos;t load analytics</h1>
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

  const data = analytics;
  const revenueEmpty = !data?.monthlyRevenue?.some((row) => row.revenue > 0);
  const listingsTrendEmpty = !data?.listingTrend?.some((row) => row.count > 0);
  const ordersTrendEmpty = !data?.orderTrend?.some((row) => row.count > 0);
  const categoriesEmpty = !data?.popularCategories?.length;
  const approvalsEmpty = !data?.approvalTrend?.some((row) => row.approved > 0 || row.rejected > 0);

  const quickLinks = [
    { Icon: LayoutGrid, label: "Manage Categories", href: "/dashboard/admin/categories" },
    { Icon: Store, label: "Moderate Listings", href: "/dashboard/admin/listings" },
    { Icon: FileCheck2, label: "Seller Applications", href: "/dashboard/admin/seller-applications" },
    { Icon: Users, label: "Sellers & Users", href: "/dashboard/admin/sellers" },
    { Icon: ShoppingBag, label: "Orders & Refunds", href: "/dashboard/admin/orders" },
    { Icon: CreditCard, label: "Transactions", href: "/dashboard/admin/transactions" },
    { Icon: Star, label: "Moderate Reviews", href: "/dashboard/admin/reviews" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold sm:text-3xl">Admin Dashboard</h1>
      <p className="mt-1 text-sm text-stone-500">
        Marketplace analytics — all figures are aggregated on the server.
        Revenue counts paid (not refunded) orders only.
      </p>

      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

      {!data ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-36 rounded-2xl"  />
          ))}
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard Icon={Users} label="Total Users" value={data.users.total} hint="All accounts" />
            <StatCard Icon={FileCheck2} label="Pending Sellers" value={data.users.sellersPending} hint="Awaiting approval" />
            <StatCard Icon={CheckCircle2} label="Approved Sellers" value={data.users.sellersApproved} hint="Can list items" />
            <StatCard Icon={FileCheck2} label="Pending Applications" value={data.pendingSellerApplications} hint="Seller applications to review" />
            <StatCard Icon={Package} label="Active Listings" value={data.listings.active} hint={`${data.listings.pending} pending · ${data.listings.sold} sold`} />
            <StatCard Icon={ShoppingBag} label="Orders" value={data.orders.total} hint="All order statuses" />
            <StatCard Icon={CreditCard} label="Revenue" value={formatBDT(data.revenue.total)} hint="Paid, not refunded" />
            <StatCard Icon={CreditCard} label="Transactions" value={transactionsTotal ?? "…"} hint="Stripe payments recorded" />
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div className="lg:col-span-2">
              <ChartCard
                title="Monthly Revenue"
                subtitle="Paid orders per month (BDT), last 6 months"
                empty={revenueEmpty}
                emptyText="No paid orders yet — revenue will appear here after the first successful checkout."
              >
                <RevenueAreaChart data={data.monthlyRevenue} />
              </ChartCard>
            </div>

            <ChartCard
              title="Listing Trend"
              subtitle="Listings created per month"
              empty={listingsTrendEmpty}
              emptyText="No listings have been created in the last 6 months."
            >
              <TrendLineChart data={data.listingTrend} name="Listings" />
            </ChartCard>

            <ChartCard
              title="Order Trend"
              subtitle="Orders placed per month"
              empty={ordersTrendEmpty}
              emptyText="No orders have been placed in the last 6 months."
            >
              <TrendLineChart data={data.orderTrend} name="Orders" color="#0284c7" />
            </ChartCard>

            <ChartCard
              title="Popular Categories"
              subtitle="Categories by total listing count"
              empty={categoriesEmpty}
              emptyText="No categories with listings yet."
            >
              <CategoryBarChart data={data.popularCategories} />
            </ChartCard>

            <ChartCard
              title="Seller Application Approvals"
              subtitle="Approved vs rejected applications per month (by review date)"
              empty={approvalsEmpty}
              emptyText="No applications have been reviewed in the last 6 months."
            >
              <ApprovalBarChart data={data.approvalTrend} />
            </ChartCard>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {quickLinks.map((link) => (
              <Link key={link.href} href={link.href} className={cardClass}>
                <link.Icon className="h-7 w-7 text-brand-700" />
                <span className="mt-3 font-bold">{link.label}</span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                  Open <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
