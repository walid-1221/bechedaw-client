"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { PackageSearch } from "lucide-react";
import ListingForm from "@/components/ListingForm";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Toasts";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditListingPage() {
  const params = useParams();
  const router = useRouter();
  const toast = useToast();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const result = await apiFetch(`/listings/${params.id}`);
        if (!cancelled) setListing(result.data || null);
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message || "Could not load this listing.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-9 w-56 rounded"  />
        <Skeleton className="h-96 rounded-3xl"  />
      </div>
    );
  }

  if (loadError || !listing) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
        <PackageSearch className="h-12 w-12 text-brand-700" />
        <h1 className="text-lg font-semibold">Couldn&apos;t load this listing</h1>
        <p className="max-w-sm text-sm text-red-600">
          {loadError || "Listing not found."}
        </p>
        <Link
          href="/dashboard/seller/listings"
          className="mt-2 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Back to My Listings
        </Link>
      </div>
    );
  }

  async function onSubmit(payload) {
    await apiFetch(`/listings/${listing.id}`, { method: "PATCH", body: payload });
    toast.success("Your changes were saved.", "Listing updated");
    router.push("/dashboard/seller/listings");
    router.refresh();
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Edit Listing</h1>
        <p className="mt-1 text-sm capitalize text-stone-500">
          Current status: {listing.status}
        </p>
      </div>
      <ListingForm initialListing={listing} submitLabel="Save changes" onSubmit={onSubmit} />
    </div>
  );
}
