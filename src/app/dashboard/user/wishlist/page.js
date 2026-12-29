"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { apiFetch } from "@/lib/api";
import ListingCard from "@/components/ListingCard";

export default function WishlistPage() {
  const [listings, setListings] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const result = await apiFetch("/wishlist/me");
        if (!cancelled) setListings(result.data?.listings || []);
      } catch (err) {
        if (!cancelled) {
          setListings([]);
          setError(err.message || "Could not load your wishlist.");
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function refresh() {
    try {
      const result = await apiFetch("/wishlist/me");
      setListings(result.data?.listings || []);
    } catch {
      // Keep the current list; the heart button already showed an error toast.
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">
          My Wishlist
          {listings ? (
            <span className="ml-2 align-middle text-base font-semibold text-brand-700">
              ({listings.length})
            </span>
          ) : null}
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Listings you saved with the heart button. Tap the heart again to remove one.
        </p>
      </div>

      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      {listings === null ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
              <div className="aspect-[4/3] animate-pulse bg-stone-200" />
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="h-3 w-20 animate-pulse rounded bg-stone-200" />
                <div className="h-5 w-full animate-pulse rounded bg-stone-200" />
                <div className="mt-auto h-7 w-20 animate-pulse rounded bg-stone-200" />
              </div>
            </div>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <Heart className="h-12 w-12 text-brand-700" />
          <h2 className="text-lg font-semibold">Your wishlist is empty</h2>
          <p className="max-w-sm text-sm text-stone-500">
            Tap the heart on any listing to save it here for later.
          </p>
          <Link href="/browse" className="mt-2 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600">
            Browse listings
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {listings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              onWishlistToggle={refresh}
            />
          ))}
        </div>
      )}
    </div>
  );
}
