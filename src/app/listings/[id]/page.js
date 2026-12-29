"use client";

import ListingDetails from "@/components/ListingDetails";

// Alias of /browse/[id] so both /browse/:id and /listings/:id work.
export default function ListingDetailsAliasPage() {
  return <ListingDetails />;
}
