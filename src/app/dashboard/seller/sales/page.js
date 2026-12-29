"use client";

import { Suspense } from "react";
import OrdersList from "@/components/OrdersList";

export default function SellerSalesPage() {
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
