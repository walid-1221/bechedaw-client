"use client";

import { Suspense } from "react";
import OrdersList from "@/components/OrdersList";
import { Skeleton } from "@/components/ui/skeleton";

export default function SellerPurchasesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-3">
          <Skeleton className="h-9 w-48 rounded"  />
          <Skeleton className="h-28 rounded-2xl"  />
        </div>
      }
    >
      <OrdersList
        endpoint="/orders/me"
        title="My Purchases"
        description="Items you have bought from other sellers."
        counterpartLabel="Seller"
        emptyTitle="No purchases yet"
        emptyText="Items you buy from other sellers will appear here."
      />
    </Suspense>
  );
}
