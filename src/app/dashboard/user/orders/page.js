"use client";

import { Suspense } from "react";
import OrdersList from "@/components/OrdersList";

export default function MyOrdersPage() {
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
        title="My Orders"
        description="Orders you have placed as a buyer, from payment to delivery."
        counterpartLabel="Seller"
        emptyTitle="No orders yet"
        emptyText="When you buy an item on Bechedaw.com, your orders will appear here."
      />
    </Suspense>
  );
}
