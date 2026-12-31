"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, LayoutGrid } from "lucide-react";
import { publicFetch } from "@/lib/api";
import MotionReveal from "@/components/MotionReveal";
import { Skeleton } from "@/components/ui/skeleton";

// Each category card is fully filled with its own rich solid colour.
// Full Tailwind class names are written out in this map so they are
// generated statically. Amber is too light for white text, so that
// card uses dark text; all others use white with strong contrast.
const CATEGORY_ACCENTS = {
  electronics: { card: "bg-indigo-700", text: "text-white", subtext: "text-indigo-100", pill: "bg-white/20 text-white" },
  furniture: { card: "bg-amber-500", text: "text-stone-900", subtext: "text-amber-950/80", pill: "bg-black/15 text-stone-900" },
  vehicles: { card: "bg-blue-700", text: "text-white", subtext: "text-blue-100", pill: "bg-white/20 text-white" },
  books: { card: "bg-violet-700", text: "text-white", subtext: "text-violet-100", pill: "bg-white/20 text-white" },
  fashion: { card: "bg-rose-700", text: "text-white", subtext: "text-rose-100", pill: "bg-white/20 text-white" },
  "home-appliances": { card: "bg-teal-700", text: "text-white", subtext: "text-teal-100", pill: "bg-white/20 text-white" },
};
const FALLBACK_ACCENTS = [
  { card: "bg-brand-700", text: "text-white", subtext: "text-brand-100", pill: "bg-white/20 text-white" },
  ...Object.values(CATEGORY_ACCENTS),
];

function accentFor(category, index) {
  return (
    CATEGORY_ACCENTS[category.slug] ||
    FALLBACK_ACCENTS[index % FALLBACK_ACCENTS.length]
  );
}

/**
 * Category cards fed by GET /api/categories (approved-listing counts
 * included by the API). With `limit`, shows the most popular ones as
 * a left-to-right marquee — used on the home page; without it, used
 * as a normal grid on /categories.
 */
export default function CategoriesGrid({ limit }) {
  const [categories, setCategories] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    publicFetch("/categories")
      .then((json) => {
        if (cancelled) return;
        const all = json.data || [];
        const sorted = Number.isFinite(limit)
          ? [...all].sort((a, b) => (b.listingCount || 0) - (a.listingCount || 0)).slice(0, limit)
          : all;
        setCategories(sorted);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load categories.");
        if (!cancelled) setCategories([]);
      });
    return () => {
      cancelled = true;
    };
  }, [limit]);

  if (categories === null) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
          >
            <Skeleton className="h-40 rounded-none"  />
            <div className="p-5">
              <Skeleton className="h-5 w-2/3 rounded"  />
              <Skeleton className="mt-2 h-4 w-full rounded"  />
              <Skeleton className="mt-2 h-4 w-1/2 rounded"  />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error || categories.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
        <LayoutGrid className="h-10 w-10 text-brand-700" />
        <p className="font-semibold">No categories yet</p>
        <p className="text-sm text-stone-500">
          {error || "Categories will appear here once an admin creates them."}
        </p>
      </div>
    );
  }

  function renderCard(category, accent) {
    return (
      <Link
        href={`/categories/${category.slug}`}
        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${accent.card}`}
      >
        {category.image ? (
          <span className="relative block h-40 shrink-0 overflow-hidden bg-brand-50">
            {/* Category images are external URLs (Unsplash/ImgBB) from the API. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={category.image}
              alt={category.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </span>
        ) : (
          <span
            className={`flex h-40 shrink-0 items-center justify-center font-display text-5xl font-bold ${accent.card} ${accent.text}`}
          >
            {category.name.slice(0, 1)}
          </span>
        )}
        <span className="flex flex-1 flex-col p-5">
          <h3 className={`text-xl font-bold ${accent.text}`}>
            {category.name}
          </h3>
          <p className={`mt-1 line-clamp-2 min-h-10 flex-1 text-sm ${accent.subtext}`}>
            {category.description || "Browse listings in this category."}
          </p>
          <span
            className={`mt-4 inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold ${accent.pill}`}
          >
            {category.listingCount || 0} listing{(category.listingCount || 0) === 1 ? "" : "s"}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </span>
      </Link>
    );
  }

  // Home page (limited): seamless left-to-right marquee reusing the
  // featured-listings behaviour — duplicated track, pause on
  // hover/touch/keyboard focus, manually scrollable row with
  // reduced motion (globals.css). Too few categories: normal grid.
  if (Number.isFinite(limit) && categories.length >= 4) {
    return (
      <div className="featured-marquee categories-marquee">
        <div
          className="featured-track items-stretch"
          style={{ "--marquee-duration": `${categories.length * 6}s` }}
        >
          <div className="flex shrink-0 gap-5 pr-5">
            {categories.map((category, index) => (
              <div key={category.id} className="w-[280px] shrink-0 sm:w-[320px]">
                {renderCard(category, accentFor(category, index))}
              </div>
            ))}
          </div>
          <div
            className="featured-track-duplicate flex shrink-0 gap-5 pr-5"
            aria-hidden="true"
            inert
          >
            {categories.map((category, index) => (
              <div key={`duplicate-${category.id}`} className="w-[280px] shrink-0 sm:w-[320px]">
                {renderCard(category, accentFor(category, index))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category, index) => (
        <MotionReveal key={category.id} delay={index * 0.06} className="h-full">
          {renderCard(category, accentFor(category, index))}
        </MotionReveal>
      ))}
    </div>
  );
}
