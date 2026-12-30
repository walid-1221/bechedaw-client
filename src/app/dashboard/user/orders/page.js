"use client";

import { Suspense } from "react";
import OrdersList from "@/components/OrdersList";
import { Skeleton } from "@/components/ui/skeleton";

export default function MyOrdersPage() {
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
        title="My Orders"
        description="Orders you have placed as a buyer, from payment to delivery."
        counterpartLabel="Seller"
        emptyTitle="No orders yet"
        emptyText="When you buy an item on Bechedaw.com, your orders will appear here."
      />
    </Suspense>
  );
}
