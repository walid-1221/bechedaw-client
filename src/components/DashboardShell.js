"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ArrowRight,
  FileCheck2,
  Heart,
  Home,
  LayoutDashboard,
  LayoutGrid,
  ListOrdered,
  Menu,
  Plus,
  Settings,
  ShoppingBag,
  Star,
  Store,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import Logo from "@/components/Logo";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";

const itemClass = (active) =>
  `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
    active
      ? "bg-brand-700 text-white shadow-sm"
      : "text-stone-600 hover:bg-brand-50 hover:text-brand-800"
  }`;

function roleLabel(user) {
  if (!user) return "";
  if (user.role === "admin") return "Administrator";
  if (user.role === "seller") {
    return user.sellerStatus === "approved"
      ? "Approved Seller"
      : `Seller (${user.sellerStatus || "pending"})`;
  }
  return "Buyer";
}

function dashboardHome(user) {
  if (user?.role === "admin") return "/dashboard/admin";
  if (user?.role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

function navItemsFor(user) {
  const common = [
    { label: "Dashboard", href: dashboardHome(user), Icon: LayoutDashboard },
    { label: "Browse Listings", href: "/browse", Icon: ShoppingBag },
    { label: "Back to Home", href: "/", Icon: Home },
  ];

  if (user.role === "admin") {
    return [
      ...common,
      { label: "Category Management", href: "/dashboard/admin/categories", Icon: LayoutGrid },
      { label: "Listing Moderation", href: "/dashboard/admin/listings", Icon: Store },
      { label: "Seller Applications", href: "/dashboard/admin/seller-applications", Icon: FileCheck2 },
      { label: "Sellers & Users", href: "/dashboard/admin/sellers", Icon: Users },
      { label: "Orders", href: "/dashboard/admin/orders", Icon: ShoppingBag },
      { label: "Transactions", href: "/dashboard/admin/transactions", Icon: TrendingUp },
      { label: "Users", href: "/dashboard/admin/users", Icon: Users },
      { label: "Reviews", href: "/dashboard/admin/reviews", Icon: Star },
      { label: "Profile Settings", href: "/dashboard/user/profile", Icon: Settings },
    ];
  }

  if (user.role === "seller" && user.sellerStatus === "approved") {
    return [
      ...common,
      { label: "My Listings", href: "/dashboard/seller/listings", Icon: Store },
      { label: "Create Listing", href: "/dashboard/seller/listings/create", Icon: Plus },
      { label: "Seller Profile", href: "/dashboard/seller/profile", Icon: Store },
      { label: "Sales", href: "/dashboard/seller/sales", Icon: TrendingUp },
      { label: "My Purchases", href: "/dashboard/seller/purchases", Icon: ShoppingBag },
      { label: "My Wishlist", href: "/dashboard/user/wishlist", Icon: Heart },
      { label: "My Reviews", href: "/dashboard/user/reviews", Icon: Star },
      { label: "My Orders", href: "/dashboard/user/orders", Icon: ListOrdered },
      { label: "Profile Settings", href: "/dashboard/user/profile", Icon: Settings },
      { label: "Become a Seller", href: "/dashboard/user/become-seller", Icon: FileCheck2 },
    ];
  }

  if (user.role === "seller") {
    // Pending sellers only get status-related navigation.
    return [
      ...common,
      { label: "Seller Status", href: "/dashboard/user/become-seller", Icon: FileCheck2 },
      { label: "My Wishlist", href: "/dashboard/user/wishlist", Icon: Heart },
      { label: "My Reviews", href: "/dashboard/user/reviews", Icon: Star },
      { label: "My Orders", href: "/dashboard/user/orders", Icon: ListOrdered },
      { label: "Profile Settings", href: "/dashboard/user/profile", Icon: Settings },
    ];
  }

  return [
    ...common,
    { label: "Become a Seller", href: "/dashboard/user/become-seller", Icon: FileCheck2 },
    { label: "My Wishlist", href: "/dashboard/user/wishlist", Icon: Heart },
    { label: "My Reviews", href: "/dashboard/user/reviews", Icon: Star },
    { label: "My Orders", href: "/dashboard/user/orders", Icon: ListOrdered },
    { label: "Profile Settings", href: "/dashboard/user/profile", Icon: Settings },
  ];
}

function SidebarNav({ user, pathname, onNavigate }) {
  const items = navItemsFor(user);
  const activeHref = items
    .map((item) => item.href)
    .filter((href) => href !== "/" && (pathname === href || pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.length - a.length)[0];

  return (
    <nav className="flex h-full flex-col" aria-label="Dashboard">
      <div className="mb-4 px-1">
        <Logo />
      </div>
      <div className="flex flex-col gap-1">
        {items.map(({ label, href, Icon }) => (
          <Link
            key={`${label}-${href}`}
            href={href}
            onClick={onNavigate}
            className={itemClass(href === activeHref || (href === "/" && pathname === "/"))}
            aria-current={href === activeHref ? "page" : undefined}
          >
            <Icon className="h-4.5 w-4.5 shrink-0" />
            {label}
          </Link>
        ))}
      </div>
      <div className="mt-auto rounded-2xl bg-brand-50 p-4">
        <p className="text-sm font-bold text-brand-900">Bechedaw.com seller hub</p>
        <p className="mt-1 text-xs leading-relaxed text-stone-600">
          {user.role === "seller" && user.sellerStatus === "approved"
            ? "Post listings, track views, and grow your sales."
            : "Browse listings or apply to become a verified seller."}
        </p>
      </div>
    </nav>
  );
}

function NotificationsBell({ user }) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function load() {
      try {
        const result = await apiFetch("/notifications/me?limit=5");
        if (!cancelled) {
          setNotifications(result.data || []);
          setUnread(result.unreadCount || 0);
        }
      } catch {
        if (!cancelled) {
          setNotifications([]);
          setUnread(0);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  async function markRead(notification) {
    if (notification.isRead) return;
    try {
      const result = await apiFetch(`/notifications/${notification.id}/read`, { method: "PATCH", body: {} });
      setNotifications((prev) =>
        prev.map((item) => (item.id === notification.id ? result.data : item))
      );
      setUnread((count) => Math.max(0, count - 1));
    } catch {
      // Keep the panel as-is; the notification stays unread.
    }
  }

  return (
    <div className="relative">
      <Button variant="ghost" size="raw"
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="relative rounded-full border border-stone-300 bg-white p-2.5 text-stone-700 transition hover:border-brand-600 hover:text-brand-800"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        aria-expanded={open}
      >
        <Bell className="h-5 w-5" />
        {unread > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </Button>

      {open ? (
        <div className="absolute right-0 top-full z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-stone-200 bg-white p-2 shadow-xl">
          <p className="px-2 pb-1 pt-1.5 text-sm font-bold">Notifications</p>
          {notifications.length === 0 ? (
            <p className="px-2 pb-2 text-sm text-stone-500">No notifications yet.</p>
          ) : (
            <ul className="flex max-h-80 flex-col overflow-y-auto">
              {notifications.map((notification) => (
                <li key={notification.id}>
                  <Button variant="ghost" size="raw"
                    type="button"
                    onClick={() => markRead(notification)}
                    className="w-full rounded-xl px-2.5 py-2 text-left transition hover:bg-brand-50"
                  >
                    <span className="flex items-center gap-1.5 text-sm font-semibold">
                      {notification.title}
                      {!notification.isRead ? <span className="h-2 w-2 shrink-0 rounded-full bg-brand-600" /> : null}
                    </span>
                    <span className="block text-xs leading-snug text-stone-500">
                      {notification.message}
                    </span>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

function PendingSellerStatus({ user }) {
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const result = await apiFetch("/seller-applications/me");
        if (!cancelled) setApplication(result.data || null);
      } catch {
        if (!cancelled) setApplication(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 rounded-3xl border border-stone-200 bg-white px-6 py-12 text-center shadow-sm">
      <span className="rounded-full bg-amber-100 px-4 py-1.5 text-sm font-bold capitalize text-amber-800">
        Seller account: {user.sellerStatus || "pending"}
      </span>
      <h1 className="text-2xl font-bold sm:text-3xl">Your seller account is pending approval</h1>
      <p className="max-w-md text-sm leading-relaxed text-stone-600">
        {loading
          ? "Checking your application status…"
          : application
            ? `Your application for "${application.businessName}" is being reviewed by an admin. Listing tools unlock as soon as you are approved.`
            : "An admin still needs to approve your seller account before you can create listings. You can also submit a seller application with your business details and ID document."}
      </p>
      {application?.status && application.status !== "pending" ? (
        <p className="text-sm text-stone-500">
          Latest application status: <span className="font-semibold capitalize">{application.status}</span>
        </p>
      ) : null}
      <div className="flex flex-wrap justify-center gap-2">
        <Link
          href="/dashboard/user/become-seller"
          className="inline-flex items-center gap-2 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          View seller application <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/browse"
          className="rounded-full border border-stone-300 px-6 py-2.5 text-sm font-semibold transition hover:border-brand-600 hover:text-brand-800"
        >
          Browse listings
        </Link>
      </div>
    </div>
  );
}

function pageTitle(pathname, user) {
  if (pathname.startsWith("/dashboard/admin/categories")) return "Category Management";
  if (pathname.startsWith("/dashboard/admin/listings")) return "Listing Moderation";
  if (pathname.startsWith("/dashboard/admin/seller-applications")) return "Seller Applications";
  if (pathname.startsWith("/dashboard/admin/sellers")) return "Sellers & Users";
  if (pathname.startsWith("/dashboard/admin/transactions")) return "Transactions";
  if (pathname.startsWith("/dashboard/admin/reviews")) return "Reviews";
  if (pathname.startsWith("/dashboard/admin/users")) return "Users";
  if (pathname.startsWith("/dashboard/admin/orders")) return "Orders";
  if (pathname.startsWith("/dashboard/admin")) return "Admin Dashboard";
  if (pathname.startsWith("/dashboard/seller/listings/create")) return "Create Listing";
  if (pathname.startsWith("/dashboard/seller/listings")) return "My Listings";
  if (pathname.startsWith("/dashboard/seller/profile")) return "Seller Profile";
  if (pathname.startsWith("/dashboard/seller/sales")) return "Sales";
  if (pathname.startsWith("/dashboard/seller/purchases")) return "My Purchases";
  if (pathname.startsWith("/dashboard/seller")) return "Seller Dashboard";
  if (pathname.startsWith("/dashboard/user/become-seller")) return "Become a Seller";
  if (pathname.startsWith("/dashboard/user/wishlist")) return "My Wishlist";
  if (pathname.startsWith("/dashboard/user/reviews")) return "My Reviews";
  if (pathname.startsWith("/dashboard/user/orders")) return "My Orders";
  if (pathname.startsWith("/dashboard/user/profile")) return "Profile Settings";
  if (pathname.startsWith("/dashboard/user")) return "My Dashboard";
  if (pathname === "/dashboard") return "Dashboard";
  return user ? roleLabel(user) : "Dashboard";
}

export default function DashboardShell({ children }) {
  const pathname = usePathname() || "/dashboard";
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAdminArea = pathname.startsWith("/dashboard/admin");
  const isSellerArea = pathname.startsWith("/dashboard/seller");
  const wrongRole =
    !!user &&
    ((isAdminArea && user.role !== "admin") ||
      (isSellerArea && user.role !== "seller"));

  // Redirects happen only after the session has resolved, so a
  // logged-in user refreshing a dashboard page is never bounced
  // to /login while the session is still loading.
  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    } else if (wrongRole) {
      router.replace("/unauthorized");
    }
  }, [isPending, user, wrongRole, pathname, router]);

  if (isPending || !user || wrongRole) {
    return (
      <div className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-700" />
          <p className="text-sm text-stone-500">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  const isPendingSeller =
    user.role === "seller" && user.sellerStatus !== "approved";

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1">
      {/* Desktop sidebar */}
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 overflow-y-auto border-r border-stone-200 bg-white p-4 lg:top-[4.5rem] lg:block lg:h-[calc(100vh-4.5rem)]">
        <SidebarNav user={user} pathname={pathname} />
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <Button variant="ghost" size="raw"
            type="button"
            aria-label="Close dashboard menu"
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-stone-950/50"
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto bg-white p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-bold text-brand-800">Dashboard</span>
              <Button variant="ghost" size="raw"
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close dashboard menu"
                className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <SidebarNav user={user} pathname={pathname} onNavigate={() => setSidebarOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="min-w-0 flex-1">
        <header className="sticky top-16 z-30 flex items-center gap-3 border-b border-stone-200 bg-stone-50/95 px-4 py-3 backdrop-blur sm:px-6 lg:top-[4.5rem]">
          <Button variant="ghost" size="raw"
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-full border border-stone-300 bg-white p-2 text-stone-700 transition hover:border-brand-600 hover:text-brand-800 lg:hidden"
            aria-label="Open dashboard menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="truncate text-base font-bold sm:text-lg">
            {pageTitle(pathname, user)}
          </h1>
          <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
            <NotificationsBell user={user} />
            <Link
              href="/dashboard/user/profile"
              className="flex items-center gap-2.5 rounded-full border border-stone-200 bg-white py-1 pl-1 pr-3 transition hover:border-brand-600"
            >
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.image} alt="" className="h-9 w-9 rounded-full object-cover" />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">
                  {(user.name || "?").slice(0, 1).toUpperCase()}
                </span>
              )}
              <span className="hidden text-left sm:block">
                <span className="block max-w-36 truncate text-sm font-semibold leading-tight">
                  {user.name}
                </span>
                <span className="block text-xs capitalize leading-tight text-brand-700">
                  {roleLabel(user)}
                </span>
              </span>
            </Link>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:p-8">
          {isSellerArea && isPendingSeller ? <PendingSellerStatus user={user} /> : children}
        </main>
      </div>
    </div>
  );
}
