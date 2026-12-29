import Link from "next/link";
import { Eye, MapPin, Sparkles, Tag } from "lucide-react";
import WishlistButton from "@/components/WishlistButton";

export function formatPrice(price) {
  const value = Number(price);
  return Number.isFinite(value) ? `$${value.toLocaleString()}` : "—";
}

export function formatBDT(amount) {
  const value = Number(amount);
  return Number.isFinite(value) ? `BDT ${value.toLocaleString()}` : "—";
}

export function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

/** Equal-size listing card used in every grid (home, browse, category). */
export default function ListingCard({ listing, categoryName, onWishlistToggle }) {
  const image = listing.images?.[0];

  return (
    <article className="relative h-full">
    <Link
      href={`/browse/${listing.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-600/40 hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] shrink-0 overflow-hidden bg-brand-50">
        {image ? (
          // Listing images are external URLs (ImgBB) from the API.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={listing.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-600 to-brand-900 text-brand-100">
            <Tag className="h-12 w-12 opacity-60" />
          </div>
        )}
        {listing.isFeatured ? (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-accent-400 px-2.5 py-1 text-xs font-bold text-stone-900 shadow">
            <Sparkles className="h-3.5 w-3.5" /> Featured
          </span>
        ) : null}
        {listing.condition ? (
          <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold capitalize text-stone-800 shadow-sm backdrop-blur">
            {listing.condition}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        {categoryName ? (
          <span className="text-xs font-bold uppercase tracking-wide text-brand-700">
            {categoryName}
          </span>
        ) : null}
        <h3 className="line-clamp-2 min-h-14 text-lg font-semibold leading-snug text-stone-900 group-hover:text-brand-800">
          {listing.title}
        </h3>
        <p className="flex items-center gap-1.5 truncate text-sm text-stone-500">
          <MapPin className="h-4 w-4 shrink-0" /> {listing.location || "Location not specified"}
          <span aria-hidden>·</span>
          {formatDate(listing.createdAt)}
        </p>
        <div className="mt-auto flex items-end justify-between pt-2">
          <span className="text-2xl font-bold text-brand-700">
            {formatPrice(listing.price)}
          </span>
          <span className="inline-flex items-center gap-1 text-sm text-stone-500">
            <Eye className="h-4 w-4" /> {listing.views || 0}
          </span>
        </div>
      </div>
    </Link>
    <WishlistButton listingId={listing.id} onToggle={onWishlistToggle} />
    </article>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <div className="aspect-[4/3] shrink-0 animate-pulse bg-stone-200" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="h-3 w-20 animate-pulse rounded bg-stone-200" />
        <div className="h-5 w-full animate-pulse rounded bg-stone-200" />
        <div className="h-5 w-2/3 animate-pulse rounded bg-stone-200" />
        <div className="mt-auto flex items-end justify-between pt-2">
          <div className="h-7 w-20 animate-pulse rounded bg-stone-200" />
          <div className="h-4 w-12 animate-pulse rounded bg-stone-200" />
        </div>
      </div>
    </div>
  );
}
