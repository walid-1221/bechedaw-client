"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Eye, PackageSearch } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/components/ListingCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const selectClass =
  "rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-600";
const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

export default function AdminSellerListingsPage() {
  const params = useParams();
  const [listings, setListings] = useState(null);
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
        const result = await apiFetch(`/admin/sellers/${params.userId}/listings?${query.toString()}`);
        if (cancelled) return;
        setListings(result.data || []);
        setPagination(result.pagination || { page, limit: 10, total: 0, totalPages: 1 });
      } catch (err) {
        if (cancelled) return;
        setListings([]);
        setError(err.message || "Could not load this seller's listings.");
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
        <h1 className="text-2xl font-bold sm:text-3xl">Seller Listings</h1>
        <Select value={status} onValueChange={(value) => { setStatus(value); setPage(1); }}>
          <SelectTrigger aria-label="Filter by status" className={`${selectClass} w-auto`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      {listings === null ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-24 rounded-2xl"  />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <PackageSearch className="h-12 w-12 text-brand-700" />
          <h2 className="text-lg font-semibold">No listings found</h2>
          <p className="max-w-sm text-sm text-stone-500">This seller has no listings with the selected status.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {listings.map((listing) => (
            <li key={listing.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
              {listing.images?.[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={listing.images[0]} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
              ) : (
                <span className="h-16 w-20 shrink-0 rounded-xl bg-brand-50" />
              )}
              <div className="min-w-0 flex-1">
                <Link href={`/browse/${listing.id}`} className="font-semibold hover:text-brand-800 hover:underline">
                  {listing.title}
                </Link>
                <p className="text-sm text-stone-500">
                  {formatBDT(listing.price)} · {listing.location} ·{" "}
                  <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{listing.views || 0}</span>
                  {listing.sold ? " · Sold" : ""}
                  {listing.isFeatured ? " · Featured" : ""}
                </p>
              </div>
              <Badge className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${STATUS_STYLES[listing.status] || ""}`}>
                {listing.status}
              </Badge>
            </li>
          ))}
        </ul>
      )}

      {listings && listings.length > 0 && pagination.totalPages > 1 ? (
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button variant="ghost" size="raw" type="button" disabled={pagination.page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">Previous</Button>
          <span className="text-sm text-stone-600">Page {pagination.page} of {pagination.totalPages}</span>
          <Button variant="ghost" size="raw" type="button" disabled={pagination.page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">Next</Button>
        </div>
      ) : null}
    </div>
  );
}
