"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  Heart,
  ListOrdered,
  Settings,
  ShoppingBag,
  Star,
  Store,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/components/ListingCard";
import { ORDER_STATUS_STYLES } from "@/components/OrdersList";
import { Stars } from "@/components/ListingReviews";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartCard, SpendingBarChart } from "@/components/analytics/Charts";

const cardClass =
  "flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl";
const statBase = "rounded-2xl border border-stone-200 bg-white p-5 shadow-sm";

function StatCard({ Icon, label, value, hint }) {
  return (
    <div className={statBase}>
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-3 truncate text-2xl font-bold sm:text-3xl">{value ?? "…"}</p>
      <p className="mt-0.5 font-semibold">{label}</p>
      {hint ? <p className="text-sm text-stone-500">{hint}</p> : null}
    </div>
  );
}

export default function UserDashboardPage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    async function load() {
      setError("");
      try {
        const result = await apiFetch("/analytics/buyer");
        if (!cancelled) setAnalytics(result.data || null);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load your dashboard summary.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user, reloadKey]);

  if (isPending) {
    return <p className="text-sm text-stone-500">Loading…</p>;
  }

  if (!user) {
    return (
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="mt-3 text-sm text-stone-600">
          Please <Link href="/login" className="underline">log in</Link> to view your dashboard.
        </p>
      </div>
    );
  }

  return (
    <div>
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

      {error && !analytics ? (
        <div className="mt-6 rounded-3xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-medium text-red-700">{error}</p>
          <Button variant="ghost" size="raw"
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="mt-3 rounded-full bg-brand-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Try again
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <StatCard
              Icon={ShoppingBag}
              label="Total Orders"
              value={analytics?.totalOrders ?? null}
              hint="Every status"
            />
            <StatCard
              Icon={CreditCard}
              label="Amount Spent"
              value={analytics ? formatBDT(analytics.amountSpent) : null}
              hint="Paid, not refunded (BDT)"
            />
            <StatCard
              Icon={Heart}
              label="Wishlist Items"
              value={analytics?.wishlistCount ?? null}
              hint="Saved for later"
            />
          </div>

          {!analytics ? (
            <Skeleton className="mt-6 h-[320px] rounded-3xl" />
          ) : (
            <div className="mt-6">
              <ChartCard
                title="Monthly spending"
                subtitle="Paid orders over the last 6 months (BDT)"
                empty={!(analytics.monthlySpending || []).some((row) => row.revenue > 0)}
                emptyText="No paid orders yet — your monthly spending will appear here after a purchase."
              >
                <SpendingBarChart data={analytics.monthlySpending || []} />
              </ChartCard>
            </div>
          )}

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold">Recent orders</h2>
                <Link href="/dashboard/user/orders" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
                  All orders <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              {!analytics ? (
                <div className="mt-4 flex flex-col gap-2.5">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <Skeleton key={index} className="h-16 rounded-2xl"  />
                  ))}
                </div>
              ) : analytics.recentOrders.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-dashed border-stone-300 px-4 py-8 text-center text-sm text-stone-500">
                  No orders yet.{" "}
                  <Link href="/browse" className="font-semibold text-brand-700 underline">Browse listings</Link>
                </p>
              ) : (
                <ul className="mt-4 flex flex-col gap-2.5">
                  {analytics.recentOrders.map((order) => (
                    <li key={order.id}>
                      <Link
                        href={`/dashboard/user/orders/${order.id}`}
                        className="flex items-center gap-3 rounded-2xl border border-stone-200 p-3 transition hover:border-brand-600/40 hover:shadow-md"
                      >
                        {order.listingImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={order.listingImage} alt="" className="h-11 w-14 shrink-0 rounded-lg object-cover" />
                        ) : (
                          <span className="h-11 w-14 shrink-0 rounded-lg bg-brand-50" />
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{order.listingTitle}</span>
                          <span className="block text-xs text-stone-400">{formatDate(order.createdAt)}</span>
                        </span>
                        <span className="text-sm font-bold text-brand-700">{formatBDT(order.amount)}</span>
                        <Badge className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${ORDER_STATUS_STYLES[order.status] || ""}`}>
                          {order.status}
                        </Badge>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold">Recent reviews</h2>
                <Link href="/dashboard/user/reviews" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
                  My reviews <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              {!analytics ? (
                <div className="mt-4 flex flex-col gap-2.5">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <Skeleton key={index} className="h-20 rounded-2xl"  />
                  ))}
                </div>
              ) : analytics.recentReviews.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-dashed border-stone-300 px-4 py-8 text-center text-sm text-stone-500">
                  No reviews yet. Review an item after your order is delivered.
                </p>
              ) : (
                <ul className="mt-4 flex flex-col gap-2.5">
                  {analytics.recentReviews.map((review) => (
                    <li key={review.id} className="rounded-2xl border border-stone-200 p-4">
                      <div className="flex items-center gap-2">
                        <Stars value={review.rating} />
                        <span className="text-xs text-stone-400">{formatDate(review.createdAt)}</span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-sm text-stone-600">{review.comment}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
              {analytics?.wishlistCount ?? "…"}
            </span>
          </h2>
          <p className="mt-1 text-sm text-stone-500">Listings you saved for later.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">Go <ArrowRight className="h-4 w-4" /></span>
        </Link>
        <Link href="/dashboard/user/reviews" className={cardClass}>
          <Star className="h-8 w-8 text-brand-700" />
          <h2 className="mt-3 font-bold">My Reviews</h2>
          <p className="mt-1 text-sm text-stone-500">Reviews you wrote for delivered orders.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">Go <ArrowRight className="h-4 w-4" /></span>
        </Link>
        <Link href="/dashboard/user/profile" className={cardClass}>
          <Settings className="h-8 w-8 text-brand-700" />
          <h2 className="mt-3 font-bold">Profile Settings</h2>
          <p className="mt-1 text-sm text-stone-500">Update your name, phone, address and business info.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">Go <ArrowRight className="h-4 w-4" /></span>
        </Link>
      </div>
    </div>
  );
}
