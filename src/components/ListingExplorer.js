"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PackageSearch, Search, SlidersHorizontal, X } from "lucide-react";
import { publicFetch } from "@/lib/api";
import ListingCard, { ListingCardSkeleton } from "@/components/ListingCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const selectClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20";
const inputClass = selectClass;
const labelClass = "block text-sm font-medium text-stone-700 mb-1.5";

function pageButtons(totalPages, current) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = new Set([1, 2, current - 1, current, current + 1, totalPages - 1, totalPages]);
  return [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
}

/**
 * Browse/category listing browser. Every search, filter, sort and
 * page change goes to the API (`GET /listings`) — no client-side
 * filtering of results.
 */
export default function ListingExplorer({
  initialCategory = "",
  fixedCategory = false,
  heading,
  subheading,
}) {
  const searchParams = useSearchParams();
  const paramSearch = searchParams.get("search") || "";
  const paramCategory =
    searchParams.get("category") || searchParams.get("categoryId") || "";

  const [searchInput, setSearchInput] = useState(paramSearch);
  const [search, setSearch] = useState(paramSearch);
  const [category, setCategory] = useState(fixedCategory ? initialCategory : paramCategory || initialCategory);
  const [condition, setCondition] = useState("");
  const [location, setLocation] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(9);
  const [showFilters, setShowFilters] = useState(false);

  const [categories, setCategories] = useState([]);
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 9, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Initial search/category values come from the URL on mount. The
  // browse pages key this component by the search params, so arriving
  // from the navbar search remounts it with the new values.

  // Debounce the free-text search field into the applied filter.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch((prev) => {
        if (prev !== searchInput) setPage(1);
        return prev === searchInput ? prev : searchInput;
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Category options for the filter select.
  useEffect(() => {
    let cancelled = false;
    publicFetch("/categories")
      .then((json) => {
        if (!cancelled) setCategories(json.data || []);
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch listings from the API whenever any filter/sort/page changes.
  useEffect(() => {
    let cancelled = false;

    async function loadListings() {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (category) params.set("category", category);
      if (condition) params.set("condition", condition);
      if (location.trim()) params.set("location", location.trim());
      if (minPrice.trim()) params.set("minPrice", minPrice.trim());
      if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
      params.set("sort", sort);
      params.set("page", String(page));
      params.set("limit", String(limit));

      try {
        const json = await publicFetch(`/listings?${params.toString()}`);
        if (cancelled) return;
        setListings(json.data || []);
        setPagination(json.pagination || { page, limit, total: 0, totalPages: 1 });
      } catch (err) {
        if (cancelled) return;
        setListings([]);
        setError(err.message || "Could not load listings.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadListings();
    return () => {
      cancelled = true;
    };
  }, [search, category, condition, location, minPrice, maxPrice, sort, page, limit, reloadKey]);

  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));
  const hasActiveFilters =
    search || category || condition || location || minPrice || maxPrice;

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    if (!fixedCategory) setCategory("");
    setCondition("");
    setLocation("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  }

  function changePage(nextPage) {
    setPage(nextPage);
  }

  const filtersForm = (
    <form
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-col gap-4"
      aria-label="Listing filters"
    >
      <div>
        <Label htmlFor="filter-search" className={labelClass}>Search</Label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            id="filter-search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Title or description…"
            className={`${inputClass} pl-9`}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="filter-category" className={labelClass}>Category</Label>
        <Select
          value={category || "__all"}
          disabled={fixedCategory}
          onValueChange={(value) => {
            setCategory(value === "__all" ? "" : value);
            setPage(1);
          }}
        >
          <SelectTrigger id="filter-category" className={selectClass}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all">All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.slug}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="filter-condition" className={labelClass}>Condition</Label>
        <Select value={condition || "__all"} onValueChange={(value) => {
            setCondition((value === "__all" ? "" : value));
            setPage(1);
          }}>
          <SelectTrigger id="filter-condition" className={selectClass}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all">Any condition</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="like-new">Like new</SelectItem>
            <SelectItem value="used">Used</SelectItem>
            <SelectItem value="refurbished">Refurbished</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="filter-location" className={labelClass}>Location</Label>
        <Input
          id="filter-location"
          value={location}
          onChange={(event) => {
            setLocation(event.target.value);
            setPage(1);
          }}
          placeholder="e.g. Dhaka"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="filter-min" className={labelClass}>Min price</Label>
          <Input
            id="filter-min"
            inputMode="decimal"
            value={minPrice}
            onChange={(event) => {
              setMinPrice(event.target.value);
              setPage(1);
            }}
            placeholder="0"
            className={inputClass}
          />
        </div>
        <div>
          <Label htmlFor="filter-max" className={labelClass}>Max price</Label>
          <Input
            id="filter-max"
            inputMode="decimal"
            value={maxPrice}
            onChange={(event) => {
              setMaxPrice(event.target.value);
              setPage(1);
            }}
            placeholder="Any"
            className={inputClass}
          />
        </div>
      </div>

      {hasActiveFilters ? (
        <Button variant="ghost" size="raw"
          type="button"
          onClick={clearFilters}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-brand-600 hover:text-brand-800"
        >
          <X className="h-4 w-4" /> Clear all filters
        </Button>
      ) : null}
    </form>
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {heading || subheading ? (
        <div className="mb-8">
          {heading ? <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{heading}</h1> : null}
          {subheading ? (
            <p className="mt-2 max-w-2xl text-stone-600">{subheading}</p>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="self-start lg:sticky lg:top-24">
          <Button variant="ghost" size="raw"
            type="button"
            onClick={() => setShowFilters((open) => !open)}
            className="mb-4 flex w-full items-center justify-between rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold shadow-sm lg:hidden"
            aria-expanded={showFilters}
          >
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-brand-700" /> Filters &amp; search
            </span>
            <span className="text-brand-700">{showFilters ? "Hide" : "Show"}</span>
          </Button>
          <div
            className={`${showFilters ? "block" : "hidden"} rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:block`}
          >
            <h2 className="mb-4 hidden text-base font-bold lg:block">Filters</h2>
            {filtersForm}
          </div>
        </aside>

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-stone-600" aria-live="polite">
              {loading
                ? "Loading listings…"
                : `${pagination.total} listing${pagination.total === 1 ? "" : "s"} found`}
            </p>
            <div className="flex items-center gap-2">
              <Label htmlFor="sort" className="text-sm font-medium text-stone-600">
                Sort by
              </Label>
              <Select value={sort} onValueChange={(value) => {
                  setSort(value);
                  setPage(1);
                }}>
                <SelectTrigger id="sort" className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-600 w-auto">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest first</SelectItem>
                  <SelectItem value="oldest">Oldest first</SelectItem>
                  <SelectItem value="price-asc">Price: low to high</SelectItem>
                  <SelectItem value="price-desc">Price: high to low</SelectItem>
                  <SelectItem value="views">Most viewed</SelectItem>
                </SelectContent>
              </Select>
              <Label htmlFor="per-page" className="sr-only">Listings per page</Label>
              <Select value={String(limit)} onValueChange={(value) => {
                  setLimit(Number(value));
                  setPage(1);
                }}>
                <SelectTrigger id="per-page" className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-600 w-auto">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="9">9 / page</SelectItem>
                  <SelectItem value="12">12 / page</SelectItem>
                  <SelectItem value="18">18 / page</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
              <p className="font-semibold text-red-800">{error}</p>
              <Button variant="ghost" size="raw"
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
                className="mt-4 rounded-full bg-brand-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                Try again
              </Button>
            </div>
          ) : loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <ListingCardSkeleton key={index} />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
              <PackageSearch className="h-12 w-12 text-brand-700" />
              <h2 className="text-lg font-semibold">No listings found</h2>
              <p className="max-w-sm text-sm text-stone-500">
                Nothing matches your current search and filters. Try a different
                keyword, a wider price range, or clear the filters.
              </p>
              <Button variant="ghost" size="raw"
                type="button"
                onClick={clearFilters}
                className="mt-2 rounded-full bg-brand-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                Clear all filters
              </Button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  categoryName={categoryNameById.get(listing.categoryId)}
                />
              ))}
            </div>
          )}

          {!loading && !error && pagination.totalPages > 1 ? (
            <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
              <Button variant="ghost" size="raw"
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => changePage(pagination.page - 1)}
                className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold transition enabled:hover:border-brand-600 enabled:hover:text-brand-800 disabled:opacity-40"
              >
                Previous
              </Button>
              {pageButtons(pagination.totalPages, pagination.page).map((pageNumber) => (
                <Button variant="ghost" size="raw"
                  key={pageNumber}
                  type="button"
                  onClick={() => changePage(pageNumber)}
                  aria-current={pageNumber === pagination.page ? "page" : undefined}
                  className={`h-10 w-10 rounded-full text-sm font-semibold transition ${
                    pageNumber === pagination.page
                      ? "bg-brand-700 text-white shadow-sm"
                      : "border border-stone-300 bg-white hover:border-brand-600 hover:text-brand-800"
                  }`}
                >
                  {pageNumber}
                </Button>
              ))}
              <Button variant="ghost" size="raw"
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => changePage(pagination.page + 1)}
                className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold transition enabled:hover:border-brand-600 enabled:hover:text-brand-800 disabled:opacity-40"
              >
                Next
              </Button>
            </nav>
          ) : null}
        </section>
      </div>
    </div>
  );
}
