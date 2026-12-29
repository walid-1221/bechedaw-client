"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Loader2, Lock, MapPin, PackageSearch, ShieldCheck } from "lucide-react";
import { Button } from "@heroui/react";
import { apiFetch, publicFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useToast } from "@/components/Toasts";
import { formatBDT } from "@/components/ListingCard";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 dark:border-stone-700 dark:bg-stone-900";
const labelClass = "block text-sm font-medium text-stone-700 dark:text-stone-200 mb-1.5";

export default function CheckoutPage() {
  const params = useParams();
  const toast = useToast();
  const { data: session } = useSession();
  const user = session?.user;

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    country: "Bangladesh",
  });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const result = await publicFetch(`/listings/${params.listingId}`);
        if (!cancelled) setListing(result.data || null);
      } catch (err) {
        if (!cancelled) setLoadError(err.message || "Listing not found.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [params.listingId]);

  // Prefill shipping fields from the signed-in user once, using the
  // render-adjustment pattern (state reset when a value changes).
  const [prefilledFor, setPrefilledFor] = useState(null);
  if (user && prefilledFor !== user.id) {
    setPrefilledFor(user.id);
    setForm((prev) => ({
      ...prev,
      fullName: prev.fullName || user.name || "",
      phone: prev.phone || user.phone || "",
      address: prev.address || user.address || "",
    }));
  }

  const isOwn = user && listing && String(user.id) === String(listing.sellerId);

  async function onSubmit(event) {
    event.preventDefault();
    setFormError("");

    if (form.fullName.trim().length < 2) {
      setFormError("Please enter the full name for delivery.");
      return;
    }
    if (!/^[+0-9][0-9\s-]{6,19}$/.test(form.phone.trim())) {
      setFormError("Please enter a valid phone number.");
      return;
    }
    if (form.address.trim().length < 5) {
      setFormError("Please enter a complete shipping address.");
      return;
    }
    if (form.city.trim().length < 2) {
      setFormError("Please enter your city.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await apiFetch("/orders/checkout", {
        method: "POST",
        body: {
          listingId: params.listingId,
          shippingAddress: {
            fullName: form.fullName.trim(),
            phone: form.phone.trim(),
            address: form.address.trim(),
            city: form.city.trim(),
            postalCode: form.postalCode.trim() || undefined,
            country: form.country.trim() || "Bangladesh",
          },
        },
      });

      if (!result.data?.url) {
        throw new Error("Stripe checkout URL was not returned. Please try again.");
      }
      toast.info("Redirecting you to secure Stripe checkout…");
      window.location.href = result.data.url;
    } catch (err) {
      setFormError(err.message || "Could not start checkout.");
      toast.error(err.message || "Could not start checkout.");
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="h-96 animate-pulse rounded-3xl bg-stone-200 dark:bg-stone-800" />
        <div className="h-64 animate-pulse rounded-3xl bg-stone-200 dark:bg-stone-800" />
      </div>
    );
  }

  if (loadError || !listing) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center dark:border-stone-700 dark:bg-stone-900">
        <PackageSearch className="h-12 w-12 text-brand-700" />
        <h1 className="text-lg font-semibold">This listing can&apos;t be purchased</h1>
        <p className="max-w-sm text-sm text-red-600 dark:text-red-400">
          {loadError || "Listing not found."}
        </p>
        <Link href="/browse" className="mt-2 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600">
          Browse listings
        </Link>
      </div>
    );
  }

  if (isOwn) {
    return (
      <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <h1 className="text-xl font-bold">You can&apos;t buy your own listing</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-stone-500 dark:text-stone-400">
          This is your listing. Head to My Listings to manage it.
        </p>
        <Link href="/dashboard/seller/listings" className="mt-5 inline-block rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600">
          Go to My Listings
        </Link>
      </div>
    );
  }

  if (listing.sold || listing.status !== "approved") {
    return (
      <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <h1 className="text-xl font-bold">{listing.sold ? "This listing is sold" : "This listing isn't available"}</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-stone-500 dark:text-stone-400">
          {listing.sold
            ? "It has already been purchased by another buyer."
            : "Only approved listings can be purchased."}
        </p>
        <Link href="/browse" className="mt-5 inline-block rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600">
          Browse listings
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold sm:text-3xl">Checkout</h1>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-500 dark:text-stone-400">
        <Lock className="h-4 w-4 text-brand-700" />
        Secure payment by Stripe · Currency BDT
      </p>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.3fr_1fr]">
        <form
          onSubmit={onSubmit}
          className="flex flex-col gap-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900"
        >
          <h2 className="font-bold">Shipping address</h2>

          <div>
            <label htmlFor="ship-name" className={labelClass}>Full name</label>
            <input id="ship-name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={inputClass} autoComplete="name" required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ship-phone" className={labelClass}>Phone</label>
              <input id="ship-phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} autoComplete="tel" required />
            </div>
            <div>
              <label htmlFor="ship-city" className={labelClass}>City</label>
              <input id="ship-city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputClass} autoComplete="address-level2" required />
            </div>
          </div>

          <div>
            <label htmlFor="ship-address" className={labelClass}>Street address</label>
            <textarea id="ship-address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={3} className={inputClass} autoComplete="street-address" required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ship-postal" className={labelClass}>
                Postal code <span className="font-normal text-stone-400">(optional)</span>
              </label>
              <input id="ship-postal" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} className={inputClass} autoComplete="postal-code" />
            </div>
            <div>
              <label htmlFor="ship-country" className={labelClass}>Country</label>
              <input id="ship-country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className={inputClass} autoComplete="country-name" required />
            </div>
          </div>

          {formError ? <p className="text-sm text-red-600 dark:text-red-400">{formError}</p> : null}

          <Button type="submit" isDisabled={submitting} fullWidth>
            {submitting ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Redirecting to Stripe…
              </span>
            ) : (
              `Pay ${formatBDT(listing.price)} with Stripe`
            )}
          </Button>
          <p className="flex items-start gap-1.5 text-xs text-stone-500 dark:text-stone-400">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
            The amount is taken from the listing price on our server. Use Stripe test
            card 4242 4242 4242 4242 in test mode.
          </p>
        </form>

        <aside className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <h2 className="font-bold">Order summary</h2>
          <div className="mt-4 flex gap-3">
            {listing.images?.[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={listing.images[0]} alt="" className="h-20 w-24 shrink-0 rounded-xl object-cover" />
            ) : (
              <span className="h-20 w-24 shrink-0 rounded-xl bg-brand-50 dark:bg-stone-800" />
            )}
            <div className="min-w-0">
              <Link href={`/browse/${listing.id}`} className="font-semibold hover:text-brand-800 hover:underline dark:hover:text-brand-500">
                {listing.title}
              </Link>
              <p className="mt-0.5 flex items-center gap-1 text-sm capitalize text-stone-500 dark:text-stone-400">
                <MapPin className="h-3.5 w-3.5" /> {listing.location} · {listing.condition}
              </p>
              <p className="mt-1 text-xs text-stone-400">Seller ID: {String(listing.sellerId || "").slice(0, 8)}…</p>
            </div>
          </div>
          <dl className="mt-5 flex flex-col gap-2 border-t border-stone-100 pt-4 text-sm dark:border-stone-800">
            <div className="flex justify-between">
              <dt className="text-stone-500 dark:text-stone-400">Item price</dt>
              <dd className="font-medium">{formatBDT(listing.price)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-stone-500 dark:text-stone-400">Delivery</dt>
              <dd className="font-medium">Calculated at handover</dd>
            </div>
            <div className="flex justify-between border-t border-stone-100 pt-2 text-base dark:border-stone-800">
              <dt className="font-bold">Total (BDT)</dt>
              <dd className="font-bold text-brand-700 dark:text-brand-500">{formatBDT(listing.price)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
