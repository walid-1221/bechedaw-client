"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Eye, Search, Sparkles, Trash2, XCircle } from "lucide-react";
import { apiFetch, publicFetch } from "@/lib/api";
import { formatPrice } from "@/components/ListingCard";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/Toasts";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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

export default function AdminListingsPage() {
  const toast = useToast();
  const [listings, setListings] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("pending");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState([]);
  const [busyKey, setBusyKey] = useState("");
  const [confirmAction, setConfirmAction] = useState(null); // {listing, kind: "reject"|"remove"}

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
    publicFetch("/categories")
      .then((json) => {
        if (!cancelled) setCategories(json.data || []);
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setError("");
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (status !== "all") params.set("status", status);
      if (category) params.set("category", category);
      params.set("sort", sort);
      params.set("page", String(page));
      params.set("limit", "10");
      try {
        const result = await apiFetch(`/admin/listings?${params.toString()}`);
        if (cancelled) return;
        setListings(result.data || []);
        setPagination(result.pagination || { page, limit: 10, total: 0, totalPages: 1 });
      } catch (err) {
        if (cancelled) return;
        setListings([]);
        setError(err.message || "Could not load listings.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [search, status, category, sort, page]);

  async function runAction(listing, actionKey, request, successMessage) {
    setBusyKey(`${listing.id}-${actionKey}`);
    try {
      const result = await request();
      if (actionKey === "remove") {
        setListings((prev) => (prev || []).filter((item) => item.id !== listing.id));
      } else if (result?.data) {
        setListings((prev) => (prev || []).map((item) => (item.id === listing.id ? result.data : item)));
      }
      toast.success(successMessage);
      setConfirmAction(null);
    } catch (err) {
      toast.error(err.message || "Action failed.");
      setConfirmAction(null);
    } finally {
      setBusyKey("");
    }
  }

  function onConfirmDialogAction() {
    if (!confirmAction) return;
    const { listing, kind } = confirmAction;
    if (kind === "reject") {
      runAction(listing, "reject", () => apiFetch(`/listings/${listing.id}/reject`, { method: "PATCH", body: {} }), "Listing rejected. The seller was notified.");
    } else {
      runAction(listing, "remove", () => apiFetch(`/listings/${listing.id}/remove`, { method: "DELETE" }), "Listing removed.");
    }
  }

  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));
  const busy = (listing, action) => busyKey === `${listing.id}-${action}`;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Listing Moderation</h1>
        <p className="mt-1 text-sm text-stone-500">
          Approve, reject, feature or remove marketplace listings. Sellers are
          notified when a listing is approved or rejected.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2.5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search title or description…"
            aria-label="Search listings"
            className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm text-stone-900 outline-none focus:border-brand-600"
          />
        </div>
        <Select value={status} onValueChange={(value) => { setStatus(value); setPage(1); }}>
          <SelectTrigger aria-label="Filter by status" className={`${selectClass} w-auto`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="all">All statuses</SelectItem>
          </SelectContent>
        </Select>
        <Select value={category || "__all"} onValueChange={(value) => { setCategory(value === "__all" ? "" : value); setPage(1); }}>
          <SelectTrigger aria-label="Filter by category" className={`${selectClass} w-auto`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all">All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(value) => { setSort(value); setPage(1); }}>
          <SelectTrigger aria-label="Sort listings" className={`${selectClass} w-auto`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="oldest">Oldest first</SelectItem>
            <SelectItem value="price-asc">Price: low to high</SelectItem>
            <SelectItem value="price-desc">Price: high to low</SelectItem>
            <SelectItem value="views">Most viewed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      {listings === null ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl"  />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <h2 className="text-lg font-semibold">No listings match</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-stone-500">
            Try a different search term or status filter.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {listings.map((listing) => (
            <li
              key={listing.id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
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
                  {formatPrice(listing.price)} · {categoryNameById.get(listing.categoryId) || "Category"} · {listing.location} ·{" "}
                  <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{listing.views || 0}</span>
                  {listing.isFeatured ? " · Featured" : ""}
                </p>
                <p className="truncate text-xs text-stone-400">Seller ID: {String(listing.sellerId || "").slice(0, 8)}…</p>
              </div>
              <Badge className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${STATUS_STYLES[listing.status] || ""}`}>
                {listing.status}
              </Badge>
              <span className="flex flex-wrap gap-1.5">
                {listing.status !== "approved" ? (
                  <Button variant="ghost" size="raw"
                    type="button"
                    disabled={!!busyKey}
                    onClick={() => runAction(listing, "approve", () => apiFetch(`/listings/${listing.id}/approve`, { method: "PATCH", body: {} }), "Listing approved. The seller was notified.")}
                    className="inline-flex items-center gap-1 rounded-full bg-brand-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> {busy(listing, "approve") ? "…" : "Approve"}
                  </Button>
                ) : null}
                {listing.status !== "rejected" ? (
                  <Button variant="ghost" size="raw"
                    type="button"
                    disabled={!!busyKey}
                    onClick={() => setConfirmAction({ listing, kind: "reject" })}
                    className="inline-flex items-center gap-1 rounded-full border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </Button>
                ) : null}
                <Button variant="ghost" size="raw"
                  type="button"
                  disabled={!!busyKey || (listing.status !== "approved" && !listing.isFeatured)}
                  title={listing.status !== "approved" ? "Only approved listings can be featured" : undefined}
                  onClick={() => runAction(listing, "feature", () => apiFetch(`/listings/${listing.id}/feature`, { method: "PATCH", body: { featured: !listing.isFeatured } }), listing.isFeatured ? "Removed from featured." : "Listing featured.")}
                  className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-accent-500 hover:text-accent-600 disabled:opacity-40"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {listing.isFeatured ? "Unfeature" : "Feature"}
                </Button>
                <Button variant="ghost" size="raw"
                  type="button"
                  disabled={!!busyKey}
                  onClick={() => setConfirmAction({ listing, kind: "remove" })}
                  className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-red-400 hover:text-red-600 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {!listings?.length ? null : pagination.totalPages > 1 ? (
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button variant="ghost" size="raw" type="button" disabled={pagination.page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">
            Previous
          </Button>
          <span className="text-sm text-stone-600">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} listings)
          </span>
          <Button variant="ghost" size="raw" type="button" disabled={pagination.page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">
            Next
          </Button>
        </div>
      ) : null}

      <ConfirmDialog
        open={!!confirmAction}
        title={confirmAction?.kind === "reject" ? "Reject this listing?" : "Remove this listing?"}
        message={
          confirmAction
            ? confirmAction.kind === "reject"
              ? `"${confirmAction.listing.title}" will be marked as rejected and hidden from the public. The seller will be notified.`
              : `"${confirmAction.listing.title}" will be permanently removed. This cannot be undone.`
            : ""
        }
        confirmLabel={confirmAction?.kind === "reject" ? "Reject listing" : "Remove listing"}
        destructive={confirmAction?.kind === "remove"}
        loading={!!busyKey}
        onCancel={() => setConfirmAction(null)}
        onConfirm={onConfirmDialogAction}
      />
    </div>
  );
}
