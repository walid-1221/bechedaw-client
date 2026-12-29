"use client";

import { Suspense } from "react";
import OrdersList from "@/components/OrdersList";

export default function SellerPurchasesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-3">
          <div className="h-9 w-48 animate-pulse rounded bg-stone-200" />
          <div className="h-28 animate-pulse rounded-2xl bg-stone-200" />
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
