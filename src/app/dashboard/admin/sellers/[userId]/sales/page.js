"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, PackageSearch } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/components/ListingCard";
import { ORDER_STATUS_STYLES } from "@/components/OrdersList";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const selectClass =
  "rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-600";

export default function AdminSellerSalesPage() {
  const params = useParams();
  const [orders, setOrders] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setError("");
      const query = new URLSearchParams({ page: String(page), limit: "10" });
      if (status !== "all") query.set("status", status);
      try {
        const result = await apiFetch(`/admin/sellers/${params.userId}/sales?${query.toString()}`);
        if (cancelled) return;
        setOrders(result.data || []);
        setPagination(result.pagination || { page, limit: 10, total: 0, totalPages: 1 });
      } catch (err) {
        if (cancelled) return;
        setOrders([]);
        setError(err.message || "Could not load this seller's sales.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [params.userId, status, page]);

  return (
    <div>
      <Link href={`/dashboard/admin/sellers/${params.userId}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to seller
      </Link>

      <div className="mb-6 mt-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold sm:text-3xl">Seller Sales</h1>
        <Select value={status} onValueChange={(value) => { setStatus(value); setPage(1); }}>
          <SelectTrigger aria-label="Filter by order status" className={`${selectClass} w-auto`}>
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
      </div>

      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      {orders === null ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-24 rounded-2xl"  />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <PackageSearch className="h-12 w-12 text-brand-700" />
          <h2 className="text-lg font-semibold">No sales found</h2>
          <p className="max-w-sm text-sm text-stone-500">This seller has no orders with the selected status.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => (
            <li key={order.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
              {order.listingImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={order.listingImage} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
              ) : (
                <span className="h-16 w-20 shrink-0 rounded-xl bg-brand-50" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{order.listingTitle}</p>
                <p className="text-sm text-stone-500">
                  Buyer: {order.buyerName || "—"} · {formatDate(order.createdAt)}
                </p>
                <p className="text-xs text-stone-400">Txn: {String(order.transactionId || "").slice(0, 16)}…</p>
              </div>
              <span className="font-bold text-brand-700">{formatBDT(order.amount)}</span>
              <Badge className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${ORDER_STATUS_STYLES[order.status] || ""}`}>
                {order.status}
              </Badge>
              <Link href={`/dashboard/user/orders/${order.id}`} className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold transition hover:border-brand-600 hover:text-brand-800">
                Order <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {orders && orders.length > 0 && pagination.totalPages > 1 ? (
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button variant="ghost" size="raw" type="button" disabled={pagination.page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">Previous</Button>
          <span className="text-sm text-stone-600">Page {pagination.page} of {pagination.totalPages}</span>
          <Button variant="ghost" size="raw" type="button" disabled={pagination.page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">Next</Button>
        </div>
      ) : null}
    </div>
  );
}
