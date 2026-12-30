"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Star, Trash2 } from "lucide-react";
import { publicFetch } from "@/lib/api";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/components/ListingCard";
import { Stars } from "@/components/ListingReviews";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/Toasts";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminReviewsPage() {
  const toast = useToast();
  const [reviews, setReviews] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setError("");
      try {
        const result = await publicFetch(`/reviews?page=${page}&limit=10`);
        if (cancelled) return;
        setReviews(result.data || []);
        setPagination(result.pagination || { page, limit: 10, total: 0, totalPages: 1 });
      } catch (err) {
        if (cancelled) return;
        setReviews([]);
        setError(err.message || "Could not load reviews.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [page]);

  async function onDeleteConfirmed() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await apiFetch(`/reviews/${toDelete.id}`, { method: "DELETE" });
      setReviews((prev) => (prev || []).filter((review) => review.id !== toDelete.id));
      setPagination((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
      toast.success("Review removed.", "Done");
      setToDelete(null);
    } catch (err) {
      toast.error(err.message || "Could not remove this review.");
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Reviews</h1>
        <p className="mt-1 text-sm text-stone-500">
          Moderate buyer reviews across the marketplace. Removing a review also
          updates the seller&apos;s average rating.
        </p>
      </div>

      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      {reviews === null ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-2xl"  />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <Star className="h-12 w-12 text-brand-700" />
          <h2 className="text-lg font-semibold">No reviews yet</h2>
          <p className="max-w-sm text-sm text-stone-500">
            Reviews from delivered orders will appear here for moderation.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center gap-2.5">
                <Stars value={review.rating} />
                <span className="text-sm font-semibold">{review.rating}/5</span>
                <span className="text-xs text-stone-400">{formatDate(review.createdAt)}</span>
                <span className="ml-auto flex gap-1.5">
                  {review.listingId ? (
                    <Link href={`/browse/${review.listingId}`} className="rounded-full border border-stone-300 px-3 py-1.5 text-xs font-semibold transition hover:border-brand-600 hover:text-brand-800">
                      Listing
                    </Link>
                  ) : null}
                  <Button variant="ghost" size="raw"
                    type="button"
                    onClick={() => setToDelete(review)}
                    className="inline-flex items-center gap-1 rounded-full border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </Button>
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600">{review.comment}</p>
              <p className="mt-2 text-xs text-stone-400">
                By {review.buyerName || "Buyer"} · Seller ID: {String(review.sellerId || "").slice(0, 8)}…
              </p>
            </li>
          ))}
        </ul>
      )}

      {reviews && reviews.length > 0 && pagination.totalPages > 1 ? (
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button variant="ghost" size="raw" type="button" disabled={pagination.page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">Previous</Button>
          <span className="text-sm text-stone-600">Page {pagination.page} of {pagination.totalPages} ({pagination.total} reviews)</span>
          <Button variant="ghost" size="raw" type="button" disabled={pagination.page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">Next</Button>
        </div>
      ) : null}

      <ConfirmDialog
        open={!!toDelete}
        title="Remove this review?"
        message={toDelete ? "This review will be permanently removed and the seller's average rating will be recalculated." : ""}
        confirmLabel="Remove review"
        destructive
        loading={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={onDeleteConfirmed}
      />
    </div>
  );
}
