"use client";

import { useEffect, useState } from "react";
import { Quote } from "lucide-react";
import { publicFetch } from "@/lib/api";
import { formatDate } from "@/components/ListingCard";
import { Stars } from "@/components/ListingReviews";
import MotionReveal from "@/components/MotionReveal";
import { Skeleton } from "@/components/ui/skeleton";

export default function Testimonials() {
  const [reviews, setReviews] = useState(null);

  useEffect(() => {
    let cancelled = false;
    publicFetch("/reviews?limit=6")
      .then((json) => {
        if (!cancelled) setReviews(json.data || []);
      })
      .catch(() => {
        if (!cancelled) setReviews([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="bg-brand-50">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <MotionReveal>
          <div className="mb-10 text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-brand-700">Buyer stories</p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight">What Our Buyers Say</h2>
            <p className="mx-auto mt-2 max-w-xl text-stone-600">
              Real reviews from buyers who received their orders on Bechedaw.com.
            </p>
          </div>
        </MotionReveal>

        {reviews === null ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-44 rounded-2xl"  />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center text-sm text-stone-500">
            No reviews yet — be the first buyer to share your experience.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review, index) => (
              <MotionReveal key={review.id} delay={index * 0.07}>
                <figure className="flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <Quote className="h-7 w-7 text-brand-600" />
                  <div className="mt-3">
                    <Stars value={review.rating} />
                  </div>
                  <blockquote className="mt-3 line-clamp-4 flex-1 text-sm leading-relaxed text-stone-600">
                    {review.comment}
                  </blockquote>
                  <figcaption className="mt-4 flex items-center gap-2.5 border-t border-stone-100 pt-4">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">
                      {(review.buyerName || "?").slice(0, 1).toUpperCase()}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">{review.buyerName || "Buyer"}</span>
                      <span className="block text-xs text-stone-400">{formatDate(review.createdAt)}</span>
                    </span>
                  </figcaption>
                </figure>
              </MotionReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
