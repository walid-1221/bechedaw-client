"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, Users } from "lucide-react";
import { apiFetch } from "@/lib/api";
import UserActions, { roleBadgeClass, roleText } from "@/components/UserActions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const selectClass =
  "rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-600";

export default function AdminUsersPage() {
  const [users, setUsers] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [sellerStatus, setSellerStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch((prev) => {
        if (prev !== searchInput) setPage(1);
        return prev === searchInput ? prev : searchInput;
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setError("");
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (search.trim()) params.set("search", search.trim());
      if (role !== "all") params.set("role", role);
      if (sellerStatus !== "all") params.set("sellerStatus", sellerStatus);
      try {
        const result = await apiFetch(`/admin/users?${params.toString()}`);
        if (cancelled) return;
        setUsers(result.data || []);
        setPagination(result.pagination || { page, limit: 10, total: 0, totalPages: 1 });
      } catch (err) {
        if (cancelled) return;
        setUsers([]);
        setError(err.message || "Could not load users.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [search, role, sellerStatus, page]);

  function onUserUpdated(updated) {
    setUsers((prev) => (prev || []).map((item) => (item.id === updated.id ? updated : item)));
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Users</h1>
        <p className="mt-1 text-sm text-stone-500">
          Search all accounts, view details and orders, ban/unban, and manage seller roles.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2.5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by name or email…"
            aria-label="Search users by name or email"
            className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm text-stone-900 outline-none focus:border-brand-600"
          />
        </div>
        <Select value={role} onValueChange={(value) => { setRole(value); setPage(1); }}>
          <SelectTrigger aria-label="Filter by role" className={`${selectClass} w-auto`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="user">Buyers</SelectItem>
            <SelectItem value="seller">Sellers</SelectItem>
            <SelectItem value="admin">Admins</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sellerStatus} onValueChange={(value) => { setSellerStatus(value); setPage(1); }}>
          <SelectTrigger aria-label="Filter by seller status" className={`${selectClass} w-auto`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any seller status</SelectItem>
            <SelectItem value="pending">Pending sellers</SelectItem>
            <SelectItem value="approved">Approved sellers</SelectItem>
            <SelectItem value="rejected">Rejected sellers</SelectItem>
          </SelectContent>
        </Select>
        <span className="ml-auto text-sm text-stone-500">
          {users === null ? "Loading…" : `${pagination.total} user(s)`}
        </span>
      </div>

      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      {users === null ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24 rounded-2xl"  />
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <Users className="h-12 w-12 text-brand-700" />
          <h2 className="text-lg font-semibold">No users match</h2>
          <p className="max-w-sm text-sm text-stone-500">
            Try a different search term or clear the role/status filters.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {users.map((user) => (
            <li
              key={user.id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              {user.profileImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.profileImage} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-700 font-bold text-white">
                  {(user.name || "?").slice(0, 1).toUpperCase()}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {user.name}
                  {user.isBanned ? (
                    <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700">Banned</span>
                  ) : null}
                  {user.sellerSuspended ? (
                    <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">Suspended</span>
                  ) : null}
                </p>
                <p className="truncate text-sm text-stone-500">
                  {user.email}
                  {user.businessName ? ` · ${user.businessName}` : ""}
                  {user.phone ? ` · ${user.phone}` : ""}
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${roleBadgeClass(user)}`}>
                {roleText(user)}
              </span>
              <UserActions user={user} onUpdated={onUserUpdated} />
              <Link
                href={`/dashboard/admin/users/${user.id}`}
                className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold transition hover:border-brand-600 hover:text-brand-800"
              >
                Details <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {users && users.length > 0 && pagination.totalPages > 1 ? (
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button variant="ghost" size="raw" type="button" disabled={pagination.page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">
            Previous
          </Button>
          <span className="text-sm text-stone-600">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button variant="ghost" size="raw" type="button" disabled={pagination.page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
