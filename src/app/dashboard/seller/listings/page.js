"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, PackageSearch, Trash2 } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/components/ListingCard";

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

export default function MyListingsPage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const [listings, setListings] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function load() {
      try {
        const result = await apiFetch("/my-listings?limit=100");
        if (!cancelled) setListings(result.data || []);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load your listings.");
          setListings([]);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  async function onDelete(listing) {
    if (!window.confirm(`Delete "${listing.title}"? This cannot be undone.`)) return;
    try {
      await apiFetch(`/listings/${listing.id}`, { method: "DELETE" });
      setListings((prev) => (prev || []).filter((item) => item.id !== listing.id));
    } catch (err) {
      setError(err.message || "Could not delete this listing.");
    }
  }

  if (isPending) {
    return <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6"><p className="text-sm text-stone-500">Loading…</p></main>;
  }

  if (!user) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold">My Listings</h1>
        <p className="mt-3 text-sm text-stone-600">
          Please <Link href="/login" className="underline">log in</Link> to see your listings.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
      <h1 className="text-3xl font-bold">My Listings</h1>
      <p className="mt-2 text-sm text-stone-500">All of your listings and their approval status.</p>

      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

      {listings === null && !error ? (
        <div className="mt-6 flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-24 animate-pulse rounded-2xl bg-stone-200" />
          ))}
        </div>
      ) : listings && listings.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <PackageSearch className="h-12 w-12 text-brand-700" />
          <h2 className="text-lg font-semibold">No listings yet</h2>
          <p className="max-w-sm text-sm text-stone-500">
            Once your seller account is approved, listings you create will appear here.
          </p>
          <Link href="/browse" className="mt-2 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600">
            Browse listings
          </Link>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {(listings || []).map((listing) => (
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
                  {formatPrice(listing.price)} · {listing.location} ·{" "}
                  <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{listing.views || 0}</span>
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${STATUS_STYLES[listing.status] || ""}`}>
                {listing.status}
              </span>
              <button
                type="button"
                onClick={() => onDelete(listing)}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-3.5 py-1.5 text-sm font-medium text-red-600 transition hover:border-red-400 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
