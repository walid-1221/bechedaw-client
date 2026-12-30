"use client";

import { Suspense, useEffect, useState } from "react";
import { publicFetch } from "@/lib/api";
import ListingExplorer from "@/components/ListingExplorer";
import { Skeleton } from "@/components/ui/skeleton";

function prettifySlug(slug) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function CategoryPage({ slug }) {
  const [category, setCategory] = useState(null);

  useEffect(() => {
    let cancelled = false;
    publicFetch(`/categories/${slug}`)
      .then((json) => {
        if (!cancelled) setCategory(json.data || null);
      })
      .catch(() => {
        if (!cancelled) setCategory(null);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Skeleton className="h-9 w-56 rounded"  />
          <Skeleton className="mt-3 h-5 w-96 max-w-full rounded"  />
        </div>
      }
    >
      <ListingExplorer
        initialCategory={slug}
        fixedCategory
        heading={category?.name || prettifySlug(slug)}
        subheading={
          category?.description ||
          "Browse approved listings in this category. Use the search and filters to narrow things down."
        }
      />
    </Suspense>
  );
}
