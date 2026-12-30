"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/components/ListingCard";
import { Stars } from "@/components/ListingReviews";
import { Skeleton } from "@/components/ui/skeleton";

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const result = await apiFetch("/reviews/me?limit=100");
        if (!cancelled) setReviews(result.data || []);
      } catch (err) {
        if (!cancelled) {
          setReviews([]);
          setError(err.message || "Could not load your reviews.");
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">My Reviews</h1>
        <p className="mt-1 text-sm text-stone-500">
          Reviews you&apos;ve written for delivered orders.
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
            After an order is delivered, you can review it from the listing page
            or your order details.
          </p>
          <Link href="/dashboard/user/orders" className="mt-2 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600">
            View my orders
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <Stars value={review.rating} />
                <span className="text-sm font-semibold">{review.rating}/5</span>
                <span className="text-xs text-stone-400">{formatDate(review.createdAt)}</span>
                <span className="ml-auto flex gap-1.5">
                  {review.listingId ? (
                    <Link
                      href={`/browse/${review.listingId}`}
                      className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-3 py-1.5 text-xs font-semibold transition hover:border-brand-600 hover:text-brand-800"
                    >
                      Listing <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : null}
                  {review.orderId ? (
                    <Link
                      href={`/dashboard/user/orders/${review.orderId}`}
                      className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-3 py-1.5 text-xs font-semibold transition hover:border-brand-600 hover:text-brand-800"
                    >
                      Order <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : null}
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600">{review.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
