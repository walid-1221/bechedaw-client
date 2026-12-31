"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, PackageSearch } from "lucide-react";
import { publicFetch } from "@/lib/api";
import ListingCard, { ListingCardSkeleton } from "@/components/ListingCard";
import MotionReveal from "@/components/MotionReveal";

/**
 * Home-page featured listings: the admin-featured approved listings
 * from GET /api/listings?featured=true. Shows skeleton cards while
 * loading and an empty state when there is nothing to feature.
 */
export default function FeaturedListings() {
  const [listings, setListings] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    publicFetch("/listings?featured=true&limit=8")   
      .then((json) => {
        if (!cancelled) setListings(json.data || []);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "Could not load featured listings.");
        setListings([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <MotionReveal>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-brand-700">
              Hand-picked for you
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight">Featured Listings</h2>
          </div>
          <Link
            href="/browse"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
          >
            View all listings <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </MotionReveal>

      {listings === null ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <ListingCardSkeleton key={index} />
          ))}
        </div>
      ) : error || listings.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
          <PackageSearch className="h-12 w-12 text-brand-700" />
          <h3 className="text-lg font-semibold">No featured listings yet</h3>
          <p className="max-w-sm text-sm text-stone-500">
            {error ||
              "Approved listings will appear here. Be the first to list something great!"}
          </p>
          <Link
            href="/browse"
            className="mt-2 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Explore listings
          </Link>
        </div>
      ) : listings.length < 4 ? (
        // Too few cards to fill a marquee row: keep the normal grid.
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((listing, index) => (
            <MotionReveal key={listing.id} delay={index * 0.05} className="h-full">
              <ListingCard listing={listing} />
            </MotionReveal>
          ))}
        </div>
      ) : (
        // Seamless marquee: the same real cards duplicated once; the
        // track loops by exactly one copy's width. The duplicate is
        // hidden from assistive tech and not focusable (inert), while
        // hover/touch/keyboard-focus pause the loop (globals.css) so
        // View Details and wishlist clicks always land. Reduced-motion
        // users get a manually scrollable single row instead.
        <div className="featured-marquee">
          <div
            className="featured-track items-stretch"
            style={{ "--marquee-duration": `${listings.length * 6}s` }}
          >
            <div className="flex shrink-0 gap-5 pr-5">
              {listings.map((listing) => (
                <div key={listing.id} className="w-[280px] shrink-0 sm:w-[320px]">
                  <ListingCard listing={listing} />
                </div>
              ))}
            </div>
            <div
              className="featured-track-duplicate flex shrink-0 gap-5 pr-5"
              aria-hidden="true"
              inert
            >
              {listings.map((listing) => (
                <div key={`duplicate-${listing.id}`} className="w-[280px] shrink-0 sm:w-[320px]">
                  <ListingCard listing={listing} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
