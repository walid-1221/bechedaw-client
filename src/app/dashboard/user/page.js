"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart, ListOrdered, Settings, Star, Store } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

const cardClass =
  "flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl";

export default function UserDashboardPage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const [wishlistCount, setWishlistCount] = useState(null);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    async function load() {
      try {
        const result = await apiFetch("/wishlist/me");
        if (!cancelled) setWishlistCount(result.data?.count ?? 0);
      } catch {
        if (!cancelled) setWishlistCount(0);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (isPending) {
    return <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6"><p className="text-sm text-stone-500">Loading…</p></main>;
  }

  if (!user) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="mt-3 text-sm text-stone-600">
          Please <Link href="/login" className="underline">log in</Link> to view your dashboard.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex items-center gap-4">
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="" className="h-16 w-16 rounded-full object-cover ring-2 ring-brand-100" />
        ) : (
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-700 text-xl font-bold text-white">
            {(user.name || "?").slice(0, 1).toUpperCase()}
          </span>
        )}
        <div>
          <h1 className="text-3xl font-bold">Welcome, {user.name?.split(" ")[0]}</h1>
          <p className="text-sm text-stone-500">{user.email}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/dashboard/user/become-seller" className={cardClass}>
          <Store className="h-8 w-8 text-brand-700" />
          <h2 className="mt-3 font-bold">Become a Seller</h2>
          <p className="mt-1 text-sm text-stone-500">Apply with your business details and ID document.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">Go <ArrowRight className="h-4 w-4" /></span>
        </Link>
        <Link href="/dashboard/user/orders" className={cardClass}>
          <ListOrdered className="h-8 w-8 text-brand-700" />
          <h2 className="mt-3 font-bold">My Orders</h2>
          <p className="mt-1 text-sm text-stone-500">See the items you have bought here.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">Go <ArrowRight className="h-4 w-4" /></span>
        </Link>
        <Link href="/dashboard/user/wishlist" className={cardClass}>
          <Heart className="h-8 w-8 text-brand-700" />
          <h2 className="mt-3 font-bold">
            My Wishlist{" "}
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-800">
              {wishlistCount === null ? "…" : wishlistCount}
            </span>
          </h2>
          <p className="mt-1 text-sm text-stone-500">Listings you saved for later.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">Go <ArrowRight className="h-4 w-4" /></span>
        </Link>
        <Link href="/dashboard/user/my-reviews" className={cardClass}>
          <Star className="h-8 w-8 text-brand-700" />
          <h2 className="mt-3 font-bold">My Reviews</h2>
          <p className="mt-1 text-sm text-stone-500">Reviews you wrote for delivered orders.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">Go <ArrowRight className="h-4 w-4" /></span>
        </Link>
        <Link href="/dashboard/user/profile-settings" className={cardClass}>
          <Settings className="h-8 w-8 text-brand-700" />
          <h2 className="mt-3 font-bold">Profile Settings</h2>
          <p className="mt-1 text-sm text-stone-500">Update your name, phone, address and business info.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">Go <ArrowRight className="h-4 w-4" /></span>
        </Link>
      </div>
    </main>
  );
}
