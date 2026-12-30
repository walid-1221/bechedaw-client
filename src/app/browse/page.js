"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ListingExplorer from "@/components/ListingExplorer";
import { Skeleton } from "@/components/ui/skeleton";

function BrowseContent() {
  const searchParams = useSearchParams();
  // Remount the explorer when arriving via navbar/footer search links
  // so its initial filter state picks up the new URL values.
  const key = `${searchParams.get("search") || ""}|${searchParams.get("category") || ""}|${searchParams.get("categoryId") || ""}`;
  return (
    <ListingExplorer
      key={key}
      heading="Browse Listings"
      subheading="Search and filter approved listings from verified sellers across all categories."
    />
  );
}

export default function BrowsePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Skeleton className="h-9 w-64 rounded"  />
          <Skeleton className="mt-3 h-5 w-96 max-w-full rounded"  />
        </div>
      }
    >
      <BrowseContent />
    </Suspense>
  );
}
