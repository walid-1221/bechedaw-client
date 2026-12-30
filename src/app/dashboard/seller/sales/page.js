"use client";

import { Suspense } from "react";
import OrdersList from "@/components/OrdersList";
import { Skeleton } from "@/components/ui/skeleton";

export default function SellerSalesPage() {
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
        endpoint="/orders/sales"
        title="Sales"
        description="Orders for your listings. Open an order to mark it shipped once paid."
        counterpartLabel="Buyer"
        emptyTitle="No sales yet"
        emptyText="When a buyer purchases one of your approved listings, the sale will appear here."
      />
    </Suspense>
  );
}
