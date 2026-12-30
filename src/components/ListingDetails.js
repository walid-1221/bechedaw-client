"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Eye,
  MapPin,
  PackageSearch,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
} from "lucide-react";
import { apiFetch, publicFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import ListingCard, { formatDate, formatPrice } from "@/components/ListingCard";
import { Badge } from "@/components/ui/badge";
import WishlistButton from "@/components/WishlistButton";
import ListingReviews, { Stars } from "@/components/ListingReviews";
import MotionReveal from "@/components/MotionReveal";
import { Button } from "@/components/ui/button";

export default function ListingDetails() {
  const params = useParams();
  const id = params?.id;
  const { data: session } = useSession();

  const [listing, setListing] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        // Signed-in requests can also preview the owner's pending listing;
        // everyone else uses the public (approved-only) endpoint.
        const result = session?.user
          ? await apiFetch(`/listings/${id}`).catch(() => publicFetch(`/listings/${id}`))
          : await publicFetch(`/listings/${id}`);
        if (cancelled) return;
        setListing(result.data || null);
        setSelectedImage(0);

        if (result.data?.categoryId) {
          publicFetch(`/listings?category=${result.data.categoryId}&limit=4&sort=newest`)
            .then((relatedResult) => {
              if (cancelled) return;
              setRelated(
                (relatedResult.data || []).filter((item) => item.id !== result.data.id).slice(0, 3)
              );
            })
            .catch(() => {
              if (!cancelled) setRelated([]);
            });
        }
      } catch (err) {
        if (cancelled) return;
        if (err.status === 404) {
          setNotFound(true);
          setListing(null);
        } else {
          setError(err.message || "Could not load this listing.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id, session?.user]);

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="aspect-[4/3] animate-pulse rounded-3xl bg-stone-200" />
            <div className="mt-4 flex gap-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-20 w-24 animate-pulse rounded-xl bg-stone-200" />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <div className="h-8 w-2/3 animate-pulse rounded bg-stone-200" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-stone-200" />
            <div className="h-24 animate-pulse rounded-2xl bg-stone-200" />
            <div className="h-24 animate-pulse rounded-2xl bg-stone-200" />
          </div>
        </div>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-3 px-6 py-20 text-center">
        <PackageSearch className="h-14 w-14 text-brand-700" />
        <h1 className="text-2xl font-bold">Listing not found</h1>
        <p className="max-w-md text-sm text-stone-500">
          This listing may have been removed, is still awaiting approval, or the
          link is incorrect.
        </p>
        <Link
          href="/browse"
          className="mt-2 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Browse listings
        </Link>
      </main>
    );
  }

  if (error || !listing) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-3 px-6 py-20 text-center">
        <h1 className="text-2xl font-bold">Couldn&apos;t load this listing</h1>
        <p className="text-sm text-red-600">{error || "Unknown error."}</p>
        <Button variant="ghost" size="raw"
          type="button"
          onClick={() => window.location.reload()}
          className="mt-2 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Try again
        </Button>
      </main>
    );
  }

  const images = listing.images?.length ? listing.images : [];
  const isOwnListing = session?.user?.id && String(session.user.id) === String(listing.sellerId);
  const canBuy = listing.status === "approved" && !listing.sold && !isOwnListing;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <Link href="/browse" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to listings
      </Link>

      <div className="mt-5 grid items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
        <MotionReveal>
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-brand-50 shadow-sm">
              {images.length > 0 ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={images[selectedImage] || images[0]}
                  alt={listing.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-600 to-brand-900 text-brand-100">
                  <Tag className="h-20 w-20 opacity-50" />
                </div>
              )}
              {listing.isFeatured ? (
                <Badge variant="accent" className="absolute left-4 top-4 px-3 py-1 text-xs shadow">
                  <Sparkles className="h-3.5 w-3.5" /> Featured
                </Badge>
              ) : null}
              {listing.status !== "approved" ? (
                <Badge variant="accent" className="absolute right-4 top-4 px-3 py-1 text-xs capitalize shadow">
                  {listing.status}
                </Badge>
              ) : listing.sold ? (
                <Badge variant="destructive" className="absolute right-4 top-4 px-3 py-1 text-xs uppercase shadow">
                  Sold
                </Badge>
              ) : null}
            </div>

            {images.length > 1 ? (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {images.map((image, index) => (
                  <Button variant="ghost" size="raw"
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    aria-label={`View photo ${index + 1}`}
                    className={`h-20 w-28 shrink-0 overflow-hidden rounded-xl transition ${
                      selectedImage === index
                        ? "ring-2 ring-brand-600 ring-offset-2"
                        : "opacity-70 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt="" className="h-full w-full object-cover" />
                  </Button>
                ))}
              </div>
            ) : null}

            <section className="mt-8 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold">Description</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-stone-600">
                {listing.description}
              </p>
            </section>
          </div>
        </MotionReveal>

        <MotionReveal delay={0.1}>
          <div className="flex flex-col gap-5 lg:sticky lg:top-24">
            <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
              <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{listing.title}</h1>
              <p className="mt-3 text-4xl font-bold text-brand-700">
                {formatPrice(listing.price)}
              </p>
              <dl className="mt-5 flex flex-col gap-2.5 text-sm">
                <div className="flex items-center gap-2 text-stone-600">
                  <Tag className="h-4 w-4 text-brand-700" />
                  <dt className="font-medium">Condition:</dt>
                  <dd className="capitalize">{listing.condition}</dd>
                </div>
                <div className="flex items-center gap-2 text-stone-600">
                  <MapPin className="h-4 w-4 text-brand-700" />
                  <dt className="font-medium">Location:</dt>
                  <dd>{listing.location}</dd>
                </div>
                <div className="flex items-center gap-2 text-stone-600">
                  <Eye className="h-4 w-4 text-brand-700" />
                  <dt className="font-medium">Views:</dt>
                  <dd>{listing.views || 0}</dd>
                </div>
                <div className="flex items-center gap-2 text-stone-600">
                  <Calendar className="h-4 w-4 text-brand-700" />
                  <dt className="font-medium">Posted:</dt>
                  <dd>{formatDate(listing.createdAt)}</dd>
                </div>
              </dl>
              {listing.sold ? (
                <Button variant="ghost" size="raw"
                  type="button"
                  disabled
                  className="mt-6 block w-full cursor-not-allowed rounded-full bg-stone-300 py-3 text-center text-sm font-bold text-stone-600"
                >
                  Sold Out
                </Button>
              ) : isOwnListing ? (
                <Button variant="ghost" size="raw"
                  type="button"
                  disabled
                  className="mt-6 block w-full cursor-not-allowed rounded-full bg-stone-300 py-3 text-center text-sm font-bold text-stone-600"
                >
                  Your Listing
                </Button>
              ) : !canBuy ? (
                <Button variant="ghost" size="raw"
                  type="button"
                  disabled
                  className="mt-6 block w-full cursor-not-allowed rounded-full bg-stone-300 py-3 text-center text-sm font-bold text-stone-600"
                >
                  Not Available
                </Button>
              ) : session?.user ? (
                <Link
                  href={`/dashboard/user/checkout/${listing.id}`}
                  className="mt-6 block rounded-full bg-brand-700 py-3 text-center text-sm font-bold text-white shadow-sm transition hover:bg-brand-600"
                >
                  Buy Now — {formatPrice(listing.price)}
                </Link>
              ) : (
                <Link
                  href={`/login?next=${encodeURIComponent(`/dashboard/user/checkout/${listing.id}`)}`}
                  className="mt-6 block rounded-full bg-brand-700 py-3 text-center text-sm font-bold text-white shadow-sm transition hover:bg-brand-600"
                >
                  Buy Now — {formatPrice(listing.price)}
                </Link>
              )}
              {canBuy ? <WishlistButton listingId={listing.id} variant="button" /> : null}
              <Link
                href="/contact"
                className="mt-2.5 block rounded-full border border-stone-300 py-2.5 text-center text-sm font-semibold text-stone-700 transition hover:border-brand-600 hover:text-brand-800"
              >
                Contact Seller
              </Link>
            </section>

            <section className="flex items-center gap-3 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <Store className="h-6 w-6" />
              </span>
              <div>
                <p className="font-semibold">Bechedaw.com Seller</p>
                <p className="text-sm text-stone-500">
                  Approved seller · ID {String(listing.sellerId || "").slice(0, 8)}
                </p>
                {listing.sellerRating?.count > 0 ? (
                  <p className="mt-1 flex items-center gap-1.5 text-sm">
                    <Stars value={listing.sellerRating.averageRating} />
                    <span className="font-semibold">{listing.sellerRating.averageRating}</span>
                    <span className="text-stone-500">
                      ({listing.sellerRating.count} review{listing.sellerRating.count === 1 ? "" : "s"})
                    </span>
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-stone-500">No seller ratings yet</p>
                )}
              </div>
            </section>

            <section className="rounded-3xl border border-brand-100 bg-brand-50 p-5">
              <h2 className="flex items-center gap-2 font-semibold text-brand-900">
                <ShieldCheck className="h-5 w-5" /> Stay safe
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-600">
                <li>Meet in a public place and inspect the item first.</li>
                <li>Never pay in advance by gift card or wire transfer.</li>
                <li>Report suspicious listings to our team.</li>
              </ul>
            </section>
          </div>
        </MotionReveal>
      </div>

      <ListingReviews listing={listing} />

      {related.length > 0 ? (
        <section className="mt-14">
          <h2 className="text-2xl font-bold">Related listings</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
