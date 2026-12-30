"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, PackageSearch, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/components/ListingCard";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

export const ORDER_STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-green-100 text-green-800",
  shipped: "bg-sky-100 text-sky-800",
  delivered: "bg-brand-100 text-brand-800",
  cancelled: "bg-stone-200 text-stone-600",
  refunded: "bg-red-100 text-red-700",
};

const selectClass =
  "rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-600";

/**
 * Shared orders list for buyer orders (/orders/me), seller sales
 * (/orders/sales) and seller purchases (/orders/me). Filtering and
 * pagination are done by the API.
 */
export default function OrdersList({
  endpoint,
  title,
  description,
  counterpartLabel,
  emptyTitle = "No orders yet",
  emptyText = "Orders you place will appear here.",
}) {
  const searchParams = useSearchParams();
  const paymentParam = searchParams.get("payment");

  const [orders, setOrders] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setError("");
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (status !== "all") params.set("status", status);
      try {
        const result = await apiFetch(`${endpoint}?${params.toString()}`);
        if (cancelled) return;
        setOrders(result.data || []);
        setPagination(result.pagination || { page, limit: 10, total: 0, totalPages: 1 });
      } catch (err) {
        if (cancelled) return;
        setOrders([]);
        setError(err.message || "Could not load orders.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [endpoint, status, page, reloadKey]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {description ? (
          <p className="mt-1 text-sm text-stone-500">{description}</p>
        ) : null}
      </div>

      {paymentParam === "success" ? (
        <p className="mb-4 flex items-center gap-2 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          Payment successful — your order is confirmed. Thank you!
        </p>
      ) : paymentParam === "cancelled" ? (
        <p className="mb-4 flex items-center gap-2 rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm font-medium text-stone-700">
          <XCircle className="h-5 w-5 shrink-0 text-stone-400" />
          Checkout was cancelled and the order was cancelled. You can try again anytime.
        </p>
      ) : paymentParam === "failed" ? (
        <p className="mb-4 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <XCircle className="h-5 w-5 shrink-0" />
          Payment could not be completed. Please try again from the listing page.
        </p>
      ) : null}

      <div className="mb-5 flex flex-wrap items-center gap-2.5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <Label htmlFor="orders-status" className="text-sm font-medium text-stone-600">
          Status
        </Label>
        <Select value={status} onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}>
          <SelectTrigger id="orders-status" className={`${selectClass} w-auto`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending payment</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
          </SelectContent>
        </Select>
        <span className="ml-auto text-sm text-stone-500">
          {orders === null ? "Loading…" : `${pagination.total} order(s)`}
        </span>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center">
          <p className="text-sm font-medium text-red-700">{error}</p>
          <Button variant="ghost" size="raw"
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="mt-3 rounded-full bg-brand-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Try again
          </Button>
        </div>
      ) : orders === null ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl"  />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <PackageSearch className="h-12 w-12 text-brand-700" />
          <h2 className="text-lg font-semibold">{emptyTitle}</h2>
          <p className="max-w-sm text-sm text-stone-500">{emptyText}</p>
          <Link href="/browse" className="mt-2 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600">
            Browse listings
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => (
            <li
              key={order.id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition hover:shadow-md"
            >
              {order.listingImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={order.listingImage} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
              ) : (
                <span className="h-16 w-20 shrink-0 rounded-xl bg-brand-50" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{order.listingTitle}</p>
                <p className="text-sm text-stone-500">
                  {counterpartLabel}:{" "}
                  {counterpartLabel === "Seller" ? order.sellerName || "Seller" : order.buyerName || "Buyer"}
                  {" · "}
                  {formatDate(order.createdAt)}
                </p>
                <p className="text-xs text-stone-400">Txn: {String(order.transactionId || "").slice(0, 14)}…</p>
              </div>
              <span className="font-bold text-brand-700">{formatBDT(order.amount)}</span>
              <Badge className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${ORDER_STATUS_STYLES[order.status] || ""}`}>
                {order.status}
              </Badge>
              <Link
                href={`/dashboard/user/orders/${order.id}`}
                className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-3.5 py-1.5 text-sm font-medium transition hover:border-brand-600 hover:text-brand-800"
              >
                Details <ArrowRight className="h-4 w-4" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {orders && orders.length > 0 && pagination.totalPages > 1 ? (
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button variant="ghost" size="raw" type="button" disabled={pagination.page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">
            Previous
          </Button>
          <span className="text-sm text-stone-600">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button variant="ghost" size="raw" type="button" disabled={pagination.page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
