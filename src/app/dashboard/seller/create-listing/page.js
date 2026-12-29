"use client";

import { useRouter } from "next/navigation";
import ListingForm from "@/components/ListingForm";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Toasts";

export default function CreateListingPage() {
  const router = useRouter();
  const toast = useToast();

  async function onSubmit(payload) {
    await apiFetch("/listings", { method: "POST", body: payload });
    toast.success("Your listing was submitted and is pending admin approval.", "Listing created");
    router.push("/dashboard/seller/listings");
    router.refresh();
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Create Listing</h1>
        <p className="mt-1 text-sm text-stone-500">
          New listings start as <span className="font-semibold">pending</span> and go
          live once an admin approves them.
        </p>
      </div>
      <ListingForm submitLabel="Submit for approval" onSubmit={onSubmit} />
    </div>
  );
}
