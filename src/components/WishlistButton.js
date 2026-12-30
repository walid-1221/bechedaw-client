"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Loader2 } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Toasts";
import { Button } from "@/components/ui/button";

// Module-level cache shared by every heart button on the page, kept in
// sync through a tiny event emitter ("wishlist-changed").
let cachedIds = null;
let cachedUserId = null;
let loadPromise = null;
const listeners = new Set();

function emit() {
  for (const listener of listeners) listener(cachedIds);
}

async function loadWishlistIds(userId) {
  if (!userId) return new Set();
  if (cachedUserId !== userId) {
    cachedIds = null;
    cachedUserId = userId;
    loadPromise = null;
  }
  if (cachedIds) return cachedIds;
  if (!loadPromise) {
    loadPromise = (async () => {
      try {
        const result = await apiFetch("/wishlist/me");
        const ids =
          result.data?.listingIds || (result.data?.listings || []).map((listing) => listing.id);
        cachedIds = new Set(ids);
      } catch {
        cachedIds = new Set();
      }
      emit();
      return cachedIds;
    })();
  }
  return loadPromise;
}

/**
 * Save/remove a listing from the wishlist.
 * variant "icon" = round heart overlay for cards;
 * variant "button" = full-width outline button for detail pages.
 */
export default function WishlistButton({ listingId, variant = "icon", onToggle }) {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const { data: session } = useSession();
  const user = session?.user;
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const isSaved = user ? saved : false;

  useEffect(() => {
    if (!user) {
      return undefined;
    }
    let cancelled = false;
    const sync = (ids) => {
      if (!cancelled && ids) setSaved(ids.has(listingId));
    };
    listeners.add(sync);
    loadWishlistIds(user.id).then((ids) => {
      if (!cancelled) setSaved(ids.has(listingId));
    });
    return () => {
      cancelled = true;
      listeners.delete(sync);
    };
  }, [user, listingId]);

  async function onClick(event) {
    event.preventDefault();
    event.stopPropagation();

    if (!user) {
      toast.info("Log in to save listings to your wishlist.");
      router.push(`/login?next=${encodeURIComponent(pathname || "/")}`);
      return;
    }

    setBusy(true);
    try {
      const result = await apiFetch("/wishlist/toggle", {
        method: "POST",
        body: { listingId },
      });
      cachedUserId = user.id;
      cachedIds = new Set(result.data?.listingIds || []);
      const nextSaved = Boolean(result.data?.saved);
      setSaved(nextSaved);
      emit();
      toast.success(
        nextSaved ? "Saved to your wishlist." : "Removed from your wishlist."
      );
      onToggle?.(nextSaved);
    } catch (err) {
      toast.error(err.message || "Could not update your wishlist.");
    } finally {
      setBusy(false);
    }
  }

  const heart = (
    <Heart
      className={`h-5 w-5 transition ${
        isSaved ? "fill-red-500 text-red-500" : "text-stone-600"
      }`}
    />
  );

  if (variant === "button") {
    return (
      <Button variant="ghost" size="raw"
        type="button"
        onClick={onClick}
        disabled={busy}
        className={`mt-2.5 flex w-full items-center justify-center gap-2 rounded-full border py-2.5 text-sm font-semibold transition disabled:opacity-60 ${
          isSaved
            ? "border-red-300 bg-red-50 text-red-600 hover:bg-red-100"
            : "border-stone-300 text-stone-700 hover:border-brand-600 hover:text-brand-800"
        }`}
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : heart}
        {isSaved ? "Saved in Wishlist" : "Save to Wishlist"}
      </Button>
    );
  }

  return (
    <Button variant="ghost" size="raw"
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
      title={isSaved ? "Remove from wishlist" : "Save to wishlist"}
      className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-md backdrop-blur transition hover:scale-110 disabled:opacity-60"
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : heart}
    </Button>
  );
}
