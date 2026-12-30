"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Search, Store, Undo2, Users, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/Toasts";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const selectClass =
  "rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-600";

function roleBadge(user) {
  if (user.role === "admin") return "bg-stone-900 text-white";
  if (user.role === "seller") {
    return user.sellerStatus === "approved"
      ? "bg-green-100 text-green-800"
      : "bg-amber-100 text-amber-800";
  }
  return "bg-brand-50 text-brand-800";
}

function roleText(user) {
  if (user.role === "admin") return "Admin";
  if (user.role === "seller") return `Seller (${user.sellerStatus || "pending"})`;
  return "Buyer";
}

export default function AdminSellersPage() {
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [sellerStatus, setSellerStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [confirmAction, setConfirmAction] = useState(null); // {user, kind}
  const [reason, setReason] = useState("");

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

  async function runAction(user, kind) {
    setBusyId(user.id);
    try {
      let result;
      let message;
      if (kind === "approve-seller") {
        result = await apiFetch(`/admin/sellers/${user.id}/approve`, { method: "PATCH", body: {} });
        message = "Seller approved. The user was notified.";
      } else if (kind === "reject-seller") {
        result = await apiFetch(`/admin/sellers/${user.id}/reject`, {
          method: "PATCH",
          body: reason.trim() ? { reason: reason.trim() } : {},
        });
        message = "Pending seller rejected and returned to buyer. The user was notified.";
      } else if (kind === "suspend") {
        result = await apiFetch(`/admin/sellers/${user.id}/suspend`, {
          method: "PATCH",
          body: reason.trim() ? { reason: reason.trim() } : {},
        });
        message = "Seller suspended. The user was notified.";
      } else if (kind === "unsuspend") {
        result = await apiFetch(`/admin/sellers/${user.id}/unsuspend`, { method: "PATCH", body: {} });
        message = "Seller reinstated. The user was notified.";
      } else {
        result = await apiFetch(`/admin/users/${user.id}/promote-to-seller`, { method: "PATCH", body: {} });
        message = "User promoted to approved seller. The user was notified.";
      }
      setUsers((prev) => (prev || []).map((item) => (item.id === user.id ? result.data : item)));
      toast.success(message, "Done");
      setConfirmAction(null);
      setReason("");
    } catch (err) {
      toast.error(err.message || "Action failed.");
      setConfirmAction(null);
    } finally {
      setBusyId("");
    }
  }

  function openConfirm(user, kind) {
    setReason("");
    setConfirmAction({ user, kind });
  }

  const confirmCopy = {
    "approve-seller": {
      title: "Approve this seller?",
      message: (user) => `${user.name} will become an approved seller and can create listings immediately.`,
      confirmLabel: "Approve seller",
      destructive: false,
    },
    "reject-seller": {
      title: "Reject this pending seller?",
      message: (user) => `${user.name} will go back to a regular buyer account.`,
      confirmLabel: "Reject seller",
      destructive: false,
    },
    promote: {
      title: "Promote to seller?",
      message: (user) => `${user.name} will become an approved seller immediately.`,
      confirmLabel: "Promote to seller",
      destructive: false,
    },
    suspend: {
      title: "Suspend this seller?",
      message: (user) => `${user.name} will be blocked from creating or editing listings until reinstated.`,
      confirmLabel: "Suspend seller",
      destructive: false,
    },
    unsuspend: {
      title: "Reinstate this seller?",
      message: (user) => `${user.name}'s seller suspension will be lifted.`,
      confirmLabel: "Reinstate seller",
      destructive: false,
    },
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Sellers &amp; Users</h1>
        <p className="mt-1 text-sm text-stone-500">
          Approve or reject sellers who registered as pending, and promote any
          buyer directly to an approved seller.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2.5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search name or email…"
            aria-label="Search users"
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
          {users.map((user) => {
            const isPendingSeller = user.role === "seller" && user.sellerStatus === "pending";
            const isApprovedSeller = user.role === "seller" && user.sellerStatus === "approved";
            return (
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
                    {user.isBanned ? <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700">Banned</span> : null}
                    {user.sellerSuspended ? <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">Suspended</span> : null}
                  </p>
                  <p className="truncate text-sm text-stone-500">
                    {user.email}
                    {user.businessName ? ` · ${user.businessName}` : ""}
                    {user.phone ? ` · ${user.phone}` : ""}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${roleBadge(user)}`}>
                  {roleText(user)}
                </span>
                <span className="flex flex-wrap gap-1.5">
                  {isPendingSeller ? (
                    <>
                      <Button variant="ghost" size="raw"
                        type="button"
                        disabled={busyId === user.id}
                        onClick={() => runAction(user, "approve-seller")}
                        className="inline-flex items-center gap-1 rounded-full bg-brand-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve Seller
                      </Button>
                      <Button variant="ghost" size="raw"
                        type="button"
                        disabled={busyId === user.id}
                        onClick={() => openConfirm(user, "reject-seller")}
                        className="inline-flex items-center gap-1 rounded-full border border-red-300 px-3.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject Seller
                      </Button>
                    </>
                  ) : user.role === "user" ? (
                    <Button variant="ghost" size="raw"
                      type="button"
                      disabled={busyId === user.id}
                      onClick={() => openConfirm(user, "promote")}
                      className="inline-flex items-center gap-1 rounded-full bg-brand-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
                    >
                      <Store className="h-3.5 w-3.5" /> Promote to Seller
                    </Button>
                  ) : isApprovedSeller ? (
                    <span className="text-xs text-stone-400">Approved seller</span>
                  ) : (
                    <span className="text-xs text-stone-400">Admin account</span>
                  )}
                  {user.role === "seller" ? (
                    <>
                      {user.sellerSuspended ? (
                        <Button variant="ghost" size="raw"
                          type="button"
                          disabled={busyId === user.id}
                          onClick={() => openConfirm(user, "unsuspend")}
                          className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-brand-600 hover:text-brand-800 disabled:opacity-50"
                        >
                          <Undo2 className="h-3.5 w-3.5" /> Reinstate
                        </Button>
                      ) : (
                        <Button variant="ghost" size="raw"
                          type="button"
                          disabled={busyId === user.id}
                          onClick={() => openConfirm(user, "suspend")}
                          className="inline-flex items-center gap-1 rounded-full border border-amber-300 px-3.5 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-50 disabled:opacity-50"
                        >
                          Suspend Seller
                        </Button>
                      )}
                      <Link href={`/dashboard/admin/sellers/${user.id}`} className="inline-flex items-center rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold transition hover:border-brand-600 hover:text-brand-800">
                        Profile
                      </Link>
                      <Link href={`/dashboard/admin/sellers/${user.id}/listings`} className="inline-flex items-center rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold transition hover:border-brand-600 hover:text-brand-800">
                        Listings
                      </Link>
                      <Link href={`/dashboard/admin/sellers/${user.id}/sales`} className="inline-flex items-center rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold transition hover:border-brand-600 hover:text-brand-800">
                        Sales
                      </Link>
                    </>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {users && users.length > 0 && pagination.totalPages > 1 ? (
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button variant="ghost" size="raw" type="button" disabled={pagination.page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">
            Previous
          </Button>
          <span className="text-sm text-stone-600">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} users)
          </span>
          <Button variant="ghost" size="raw" type="button" disabled={pagination.page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">
            Next
          </Button>
        </div>
      ) : null}

      <ConfirmDialog
        open={!!confirmAction}
        title={confirmAction ? confirmCopy[confirmAction.kind].title : ""}
        message={confirmAction ? confirmCopy[confirmAction.kind].message(confirmAction.user) : ""}
        confirmLabel={confirmAction ? confirmCopy[confirmAction.kind].confirmLabel : "Confirm"}
        destructive={false}
        loading={!!busyId}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => confirmAction && runAction(confirmAction.user, confirmAction.kind)}
      >
        {confirmAction?.kind === "reject-seller" || confirmAction?.kind === "suspend" ? (
          <div className="mt-4">
            <Label htmlFor="seller-reject-reason" className="mb-1.5 block text-sm font-medium">
              Reason (optional, shown to the user)
            </Label>
            <Textarea
              id="seller-reject-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={3}
              maxLength={500}
              placeholder={confirmAction?.kind === "suspend" ? "Why is this seller being suspended?" : "Why is this seller being rejected?"}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-brand-600"
            />
          </div>
        ) : null}
      </ConfirmDialog>
    </div>
  );
}
