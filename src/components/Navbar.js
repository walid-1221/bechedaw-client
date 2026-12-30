"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Menu,
  Search,
  Settings,
  ShoppingBag,
  Store,
  X,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/browse" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Bechedaw.com home">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
        <ShoppingBag className="h-5 w-5" />
      </span>
      <span className="text-lg font-bold tracking-tight text-stone-900">
        Bechedaw<span className="text-brand-700">.com</span>
      </span>
    </Link>
  );
}

function dashboardHref(user) {
  if (user?.role === "admin") return "/dashboard/admin";
  if (user?.role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

function roleLabel(user) {
  if (user?.role === "admin") return "Administrator";
  if (user?.role === "seller") {
    return user.sellerStatus === "approved"
      ? "Seller (approved)"
      : `Seller (${user.sellerStatus || "pending"})`;
  }
  return "Buyer";
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [query, setQuery] = useState("");
  const dropdownRef = useRef(null);

  // Close menus on navigation. Adjusting state during render is the
  // React-recommended pattern for resetting state when a prop changes.
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
    setDropdownOpen(false);
  }

  useEffect(() => {
    if (!dropdownOpen) return;
    function onPointerDown(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    function onKey(event) {
      if (event.key === "Escape") setDropdownOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [dropdownOpen]);

  function isActive(href) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname?.startsWith(`${href}/`);
  }

  function onSearch(event) {
    event.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/browse?search=${encodeURIComponent(trimmed)}` : "/browse");
    setMenuOpen(false);
  }

  const searchForm = (id, className) => (
    <form onSubmit={onSearch} className={className} role="search">
      <Label htmlFor={id} className="sr-only">
        Search listings
      </Label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <Input
          id={id}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search listings…"
          className="w-full rounded-full border border-stone-300 bg-white py-2 pl-9 pr-4 text-sm text-stone-900 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
        />
      </div>
    </form>
  );

  const dropdownItemClass =
    "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-stone-700 transition hover:bg-brand-50 hover:text-brand-800";

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:gap-4 sm:px-6 lg:h-[4.5rem] lg:px-8">
        <Logo />

        <nav className="ml-2 hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-3 py-2 text-sm font-medium transition hover:text-brand-700 ${
                isActive(link.href)
                  ? "text-brand-700"
                  : "text-stone-600"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {searchForm("nav-search", "mx-auto hidden w-full max-w-md flex-1 md:block")}

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {isPending ? (
            <Skeleton className="h-9 w-9 rounded-full"  />
          ) : !user ? (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-brand-50 hover:text-brand-800"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <Button variant="ghost" size="raw"
                type="button"
                onClick={() => setDropdownOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full p-1 transition hover:bg-brand-50"
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
              >
                {user.image ? (
                  // ImgBB URL stored as profileImage, mapped back to image by Better Auth.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt=""
                    className="h-9 w-9 rounded-full object-cover ring-2 ring-brand-100"
                  />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">
                    {(user.name || "?").slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="hidden text-left sm:block">
                  <span className="block max-w-28 truncate text-sm font-semibold leading-tight text-stone-900">
                    {user.name}
                  </span>
                  <span className="block text-xs leading-tight text-stone-500">
                    {roleLabel(user)}
                  </span>
                </span>
                <ChevronDown
                  className={`hidden h-4 w-4 text-stone-500 transition-transform sm:block ${dropdownOpen ? "rotate-180" : ""}`}
                />
              </Button>

              {dropdownOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl"
                >
                  <div className="border-b border-stone-100 px-3 pb-2.5 pt-2">
                    <p className="truncate text-sm font-semibold text-stone-900">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                    <span className="mt-1.5 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-800">
                      {roleLabel(user)}
                    </span>
                  </div>
                  <div className="flex flex-col pt-1">
                    <Link href={dashboardHref(user)} className={dropdownItemClass} onClick={() => setDropdownOpen(false)}>
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                    {user.role === "seller" ? (
                      <Link href="/dashboard/seller/listings" className={dropdownItemClass} onClick={() => setDropdownOpen(false)}>
                        <Store className="h-4 w-4" /> My Listings
                      </Link>
                    ) : null}
                    <Link href="/dashboard/user/orders" className={dropdownItemClass} onClick={() => setDropdownOpen(false)}>
                      <ListOrdered className="h-4 w-4" /> My Orders
                    </Link>
                    <Link href="/dashboard/user/profile" className={dropdownItemClass} onClick={() => setDropdownOpen(false)}>
                      <Settings className="h-4 w-4" /> Profile Settings
                    </Link>
                    <Link href="/logout" className={`${dropdownItemClass} text-red-600 hover:bg-red-50 hover:text-red-700`} onClick={() => setDropdownOpen(false)}>
                      <LogOut className="h-4 w-4" /> Logout
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          <Button variant="ghost" size="raw"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-full p-2 text-stone-700 transition hover:bg-brand-50 lg:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
      </div>

      {menuOpen ? (
        <div className="border-t border-stone-200 px-4 pb-5 pt-3 lg:hidden">
          {searchForm("nav-search-mobile", "md:hidden")}
          <nav className="mt-2 flex flex-col" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-3 py-2.5 text-base font-medium transition hover:bg-brand-50 ${
                  isActive(link.href) ? "text-brand-700" : "text-stone-700"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {!user && !isPending ? (
            <div className="mt-3 flex gap-2">
              <Link
                href="/login"
                className="flex-1 rounded-full border border-stone-300 py-2.5 text-center text-sm font-semibold text-stone-800"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="flex-1 rounded-full bg-brand-700 py-2.5 text-center text-sm font-semibold text-white"
              >
                Register
              </Link>
            </div>
          ) : user ? (
            <div className="mt-3 flex flex-col border-t border-stone-200 pt-3">
              <Link href={dashboardHref(user)} className={dropdownItemClass}>
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Link>
              {user.role === "seller" ? (
                <Link href="/dashboard/seller/listings" className={dropdownItemClass}>
                  <Store className="h-4 w-4" /> My Listings
                </Link>
              ) : null}
              <Link href="/dashboard/user/orders" className={dropdownItemClass}>
                <ListOrdered className="h-4 w-4" /> My Orders
              </Link>
              <Link href="/dashboard/user/profile" className={dropdownItemClass}>
                <Settings className="h-4 w-4" /> Profile Settings
              </Link>
              <Link href="/logout" className={`${dropdownItemClass} text-red-600`}>
                <LogOut className="h-4 w-4" /> Logout
              </Link>
            </div>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
