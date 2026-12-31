"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Star } from "lucide-react";
import { Button } from "@heroui/react";
import { apiFetch, publicFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useToast } from "@/components/Toasts";
import { formatDate } from "@/components/ListingCard";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button as ShadcnButton } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20";

export function Stars({ value, className = "h-4 w-4" }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${className} ${star <= Math.round(value || 0) ? "fill-amber-400 text-amber-400" : "text-stone-300"}`}
        />
      ))}
    </span>
  );
}

export default function ListingReviews({ listing }) {
  const pathname = usePathname();
  const toast = useToast();
  const { data: session } = useSession();
  const user = session?.user;

  const [reviews, setReviews] = useState(null);
  const [sellerRating, setSellerRating] = useState(listing.sellerRating || null);
  const [myDeliveredOrder, setMyDeliveredOrder] = useState(null);
  const [myReview, setMyReview] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadReviews() {
      try {
        const result = await publicFetch(`/reviews?listingId=${listing.id}&limit=20`);
        if (!cancelled) setReviews(result.data || []);
      } catch {
        if (!cancelled) setReviews([]);
      }
    }
    loadReviews();
    return () => {
      cancelled = true;
    };
  }, [listing.id]);

  // Work out whether the signed-in user bought (and received) this
  // listing and hasn't reviewed that order yet.
  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    async function loadEligibility() {
      try {
        const [ordersResult, reviewsResult] = await Promise.all([
          apiFetch("/orders/me?status=delivered&limit=100"),
          apiFetch("/reviews/me?limit=100"),
        ]);
        if (cancelled) return;
        const order = (ordersResult.data || []).find((item) => item.listingId === listing.id) || null;
        setMyDeliveredOrder(order);
        const mine = order
          ? (reviewsResult.data || []).find((review) => review.orderId === order.id) || null
          : null;
        setMyReview(mine);
      } catch {
        if (!cancelled) {
          setMyDeliveredOrder(null);
          setMyReview(null);
        }
      }
    }
    loadEligibility();
    return () => {
      cancelled = true;
    };
  }, [user, listing.id]);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    if (!myDeliveredOrder) {
      setError("Only the buyer of a delivered order can review this listing.");
      return;
    }
    if (rating < 1) {
      setError("Please choose a rating from 1 to 5 stars.");
      return;
    }
    if (comment.trim().length < 1) {
      setError("Please write a short comment.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await apiFetch("/reviews", {
        method: "POST",
        body: { orderId: myDeliveredOrder.id, rating, comment: comment.trim() },
      });
      setMyReview(result.data);
      setReviews((prev) => [result.data, ...(prev || [])]);
      setComment("");
      setRating(0);
      toast.success("Thanks! Your review was published.", "Review submitted");

      const aggregate = await publicFetch(`/reviews/seller/${listing.sellerId}`);
      setSellerRating({
        averageRating: aggregate.data?.averageRating ?? null,
        count: aggregate.data?.count ?? 0,
      });
    } catch (err) {
      setError(err.message || "Could not submit your review.");
      toast.error(err.message || "Could not submit your review.");
    } finally {
      setSubmitting(false);
    }
  }

  const shownRating = hoverRating || rating;

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-bold">Reviews</h2>
        {sellerRating && sellerRating.count > 0 ? (
          <p className="flex items-center gap-2 text-sm text-stone-600">
            <Stars value={sellerRating.averageRating} />
            <span className="font-semibold">{sellerRating.averageRating}</span>
            <span>· {sellerRating.count} seller review{sellerRating.count === 1 ? "" : "s"}</span>
          </p>
        ) : null}
      </div>

      {/* Review form / eligibility notes */}
      <div className="mt-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        {!user ? (
          <p className="text-sm text-stone-600">
            <Link href={`/login?next=${encodeURIComponent(pathname || `/browse/${listing.id}`)}`} className="font-semibold text-brand-700 underline">
              Log in
            </Link>{" "}
            to review this listing after you receive your order.
          </p>
        ) : myReview ? (
          <div>
            <p className="font-semibold">You reviewed this purchase</p>
            <p className="mt-1 flex items-center gap-2 text-sm">
              <Stars value={myReview.rating} /> <span>{myReview.rating}/5</span>
            </p>
            <p className="mt-1 text-sm text-stone-600">{myReview.comment}</p>
          </div>
        ) : myDeliveredOrder ? (
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <div>
              <p className="font-semibold">Rate this purchase</p>
              <div className="mt-1.5 flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <ShadcnButton variant="ghost" size="raw"
                    key={star}
                    type="button"
                    aria-label={`${star} star${star === 1 ? "" : "s"}`}
                    onMouseEnter={() => setHoverRating(star)}
                    onClick={() => setRating(star)}
                    className="rounded-full p-0.5 transition hover:scale-110"
                  >
                    <Star
                      className={`h-7 w-7 ${star <= shownRating ? "fill-amber-400 text-amber-400" : "text-stone-300"}`}
                    />
                  </ShadcnButton>
                ))}
                {rating ? <span className="ml-2 text-sm font-medium">{rating}/5</span> : null}
              </div>
            </div>
            <div>
              <Label htmlFor="review-comment" className="mb-1.5 block text-sm font-medium">
                Comment
              </Label>
              <Textarea
                id="review-comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                rows={3}
                maxLength={1000}
                placeholder="How was the item and the seller?"
                className={inputClass}
                required
              />
            </div>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <Button type="submit" isDisabled={submitting} className="self-start">
              {submitting ? "Submitting…" : "Submit review"}
            </Button>
          </form>
        ) : (
          <p className="text-sm text-stone-600">
            Only the buyer of a delivered order for this item can leave a review.
          </p>
        )}
      </div>

      {/* Review list */}
      {reviews === null ? (
        <div className="mt-5 flex flex-col gap-3">
          {Array.from({ length: 2 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl"  />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <p className="mt-5 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center text-sm text-stone-500">
          No reviews yet for this listing.
        </p>
      ) : (
        <ul className="mt-5 flex flex-col gap-3">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">
                  {(review.buyerName || "?").slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <p className="text-sm font-semibold">{review.buyerName || "Buyer"}</p>
                  <p className="text-xs text-stone-400">{formatDate(review.createdAt)}</p>
                </div>
                <span className="ml-auto">
                  <Stars value={review.rating} />
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600">{review.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
