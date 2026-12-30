"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, LayoutGrid } from "lucide-react";
import { publicFetch } from "@/lib/api";
import MotionReveal from "@/components/MotionReveal";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Category cards fed by GET /api/categories (approved-listing counts
 * included by the API). With `limit`, shows the most popular ones —
 * used on the home page; without it, used on /categories.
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

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category, index) => (
        <MotionReveal key={category.id} delay={index * 0.06} className="h-full">
          <Link
            href={`/categories/${category.slug}`}
            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-600/40 hover:shadow-xl"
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
              <span className="flex h-40 shrink-0 items-center justify-center bg-brand-50 font-display text-5xl font-bold text-brand-700">
                {category.name.slice(0, 1)}
              </span>
            )}
            <span className="flex flex-1 flex-col p-5">
              <h3 className="text-xl font-bold text-stone-900 group-hover:text-brand-800">
                {category.name}
              </h3>
              <p className="mt-1 line-clamp-2 min-h-10 flex-1 text-sm text-stone-500">
                {category.description || "Browse listings in this category."}
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                {category.listingCount || 0} listing{(category.listingCount || 0) === 1 ? "" : "s"}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </span>
          </Link>
        </MotionReveal>
      ))}
    </div>
  );
}
