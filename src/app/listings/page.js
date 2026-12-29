"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ListingExplorer from "@/components/ListingExplorer";

function ListingsContent() {
  const searchParams = useSearchParams();
  const key = `${searchParams.get("search") || ""}|${searchParams.get("category") || ""}|${searchParams.get("categoryId") || ""}`;
  return (
    <ListingExplorer
      key={key}
      heading="Browse Listings"
      subheading="Search and filter approved listings from verified sellers across all categories."
    />
  );
}

// Alias of /browse so both /browse and /listings work.
export default function ListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-9 w-64 animate-pulse rounded bg-stone-200" />
        </div>
      }
    >
      <ListingsContent />
    </Suspense>
  );
}
