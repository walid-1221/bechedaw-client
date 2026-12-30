"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CreditCard, Search } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/components/ListingCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const selectClass =
  "rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-600";
const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800",
  paid: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-700",
  cancelled: "bg-stone-200 text-stone-600",
  refunded: "bg-rose-100 text-rose-700",
};

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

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
      try {
        const result = await apiFetch(`/admin/transactions?${params.toString()}`);
        if (cancelled) return;
        setPayments(result.data || []);
        setPagination(result.pagination || { page, limit: 10, total: 0, totalPages: 1 });
      } catch (err) {
        if (cancelled) return;
        setPayments([]);
        setError(err.message || "Could not load transactions.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [search, status, page]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Transactions</h1>
        <p className="mt-1 text-sm text-stone-500">
          All Stripe payments across the marketplace, newest first.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2.5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search transaction / session / payment intent…"
            aria-label="Search transactions"
            className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm text-stone-900 outline-none focus:border-brand-600"
          />
        </div>
        <Select value={status} onValueChange={(value) => { setStatus(value); setPage(1); }}>
          <SelectTrigger aria-label="Filter by payment status" className={`${selectClass} w-auto`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
          </SelectContent>
        </Select>
        <span className="ml-auto text-sm text-stone-500">
          {payments === null ? "Loading…" : `${pagination.total} transaction(s)`}
        </span>
      </div>

      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      {payments === null ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl"  />
          ))}
        </div>
      ) : payments.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <CreditCard className="h-12 w-12 text-brand-700" />
          <h2 className="text-lg font-semibold">No transactions match</h2>
          <p className="max-w-sm text-sm text-stone-500">
            Payments created through Stripe Checkout will appear here.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {payments.map((payment) => (
            <li
              key={payment.id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <CreditCard className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{payment.listingTitle || "Order payment"}</p>
                <p className="break-all font-mono text-xs text-stone-500">{payment.transactionId}</p>
                <p className="text-xs text-stone-400">
                  {payment.stripePaymentIntentId ? `PI: ${payment.stripePaymentIntentId}` : "No payment intent yet"}
                  {" · "}
                  {formatDate(payment.createdAt)}
                </p>
              </div>
              <span className="font-bold text-brand-700">{formatBDT(payment.amount)}</span>
              <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${STATUS_STYLES[payment.status] || ""}`}>
                {payment.status}
              </span>
              {payment.orderId ? (
                <Link
                  href={`/dashboard/user/orders/${payment.orderId}`}
                  className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold transition hover:border-brand-600 hover:text-brand-800"
                >
                  Order <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      {payments && payments.length > 0 && pagination.totalPages > 1 ? (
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
