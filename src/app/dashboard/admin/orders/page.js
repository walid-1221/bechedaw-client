"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw, Search } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/components/ListingCard";
import { ORDER_STATUS_STYLES } from "@/components/OrdersList";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/Toasts";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const selectClass =
  "rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-600";
const idInputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-600";
const REFUNDABLE = ["confirmed", "shipped", "delivered"];

export default function AdminOrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [buyerId, setBuyerId] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [page, setPage] = useState(1);
  const [refundTarget, setRefundTarget] = useState(null);
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch((prev) => {
        if (prev !== searchInput) setPage(1);
        return prev === searchInput ? prev : searchInput;
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setError("");
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (search.trim()) params.set("search", search.trim());
      if (status !== "all") params.set("status", status);
      if (buyerId.trim()) params.set("buyerId", buyerId.trim());
      if (sellerId.trim()) params.set("sellerId", sellerId.trim());
      try {
        const result = await apiFetch(`/admin/orders?${params.toString()}`);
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
  }, [search, status, buyerId, sellerId, page]);

  async function onRefundConfirmed() {
    if (!refundTarget) return;
    setBusyId(refundTarget.id);
    try {
      const result = await apiFetch(`/admin/orders/${refundTarget.id}/refund`, {
        method: "PATCH",
        body: {},
      });
      setOrders((prev) =>
        (prev || []).map((item) =>
          item.id === refundTarget.id ? result.data.order : item
        )
      );
      toast.success("Order refunded and the listing is available again.", "Refund processed");
      setRefundTarget(null);
    } catch (err) {
      toast.error(err.message || "Refund failed.");
      setRefundTarget(null);
    } finally {
      setBusyId("");
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Orders</h1>
        <p className="mt-1 text-sm text-stone-500">
          Search and filter all marketplace orders. Paid orders can be refunded
          (the listing becomes available again).
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2.5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search title or transaction ID…"
            aria-label="Search orders"
            className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm text-stone-900 outline-none focus:border-brand-600"
          />
        </div>
        <Select value={status} onValueChange={(value) => { setStatus(value); setPage(1); }}>
          <SelectTrigger aria-label="Filter by status" className={`${selectClass} w-auto`}>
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
        <div className="min-w-40 flex-1 sm:flex-none">
          <Label htmlFor="buyer-id" className="sr-only">Buyer ID</Label>
          <Input id="buyer-id" value={buyerId} onChange={(event) => { setBuyerId(event.target.value); setPage(1); }} placeholder="Buyer ID (optional)" className={idInputClass} />
        </div>
        <div className="min-w-40 flex-1 sm:flex-none">
          <Label htmlFor="seller-id" className="sr-only">Seller ID</Label>
          <Input id="seller-id" value={sellerId} onChange={(event) => { setSellerId(event.target.value); setPage(1); }} placeholder="Seller ID (optional)" className={idInputClass} />
        </div>
      </div>

      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      {orders === null ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl"  />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <h2 className="text-lg font-semibold">No orders match</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-stone-500">
            Try a different search term or clear the filters.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => (
            <li
              key={order.id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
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
                  Buyer: {order.buyerName || "—"} · Seller: {order.sellerName || "—"} · {formatDate(order.createdAt)}
                </p>
                <p className="text-xs text-stone-400">Txn: {String(order.transactionId || "").slice(0, 16)}…</p>
              </div>
              <span className="font-bold text-brand-700">{formatBDT(order.amount)}</span>
              <Badge className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${ORDER_STATUS_STYLES[order.status] || ""}`}>
                {order.status}
              </Badge>
              <span className="flex gap-1.5">
                {REFUNDABLE.includes(order.status) ? (
                  <Button variant="ghost" size="raw"
                    type="button"
                    disabled={busyId === order.id}
                    onClick={() => setRefundTarget(order)}
                    className="inline-flex items-center gap-1 rounded-full border border-red-300 px-3.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Refund
                  </Button>
                ) : null}
                <Link
                  href={`/dashboard/user/orders/${order.id}`}
                  className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold transition hover:border-brand-600 hover:text-brand-800"
                >
                  Details <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </span>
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
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} orders)
          </span>
          <Button variant="ghost" size="raw" type="button" disabled={pagination.page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">
            Next
          </Button>
        </div>
      ) : null}

      <ConfirmDialog
        open={!!refundTarget}
        title="Refund this order?"
        message={
          refundTarget
            ? `Refund ${formatBDT(refundTarget.amount)} for "${refundTarget.listingTitle}" via Stripe? The buyer and seller will be notified and the listing becomes available again.`
            : ""
        }
        confirmLabel="Process refund"
        destructive
        loading={!!busyId}
        onCancel={() => setRefundTarget(null)}
        onConfirm={onRefundConfirmed}
      />
    </div>
  );
}
