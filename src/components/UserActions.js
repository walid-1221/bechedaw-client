"use client";

import { useState } from "react";
import { CheckCircle2, Store, Undo2, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/Toasts";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function roleBadgeClass(user) {
  if (user.role === "admin") return "bg-stone-900 text-white";
  if (user.role === "seller") {
    return user.sellerStatus === "approved"
      ? "bg-green-100 text-green-800"
      : "bg-amber-100 text-amber-800";
  }
  return "bg-brand-50 text-brand-800";
}

export function roleText(user) {
  if (user.role === "admin") return "Admin";
  if (user.role === "seller") return `Seller (${user.sellerStatus || "pending"})`;
  return "Buyer";
}

const CONFIRM_COPY = {
  ban: {
    title: "Ban this user?",
    message: (user) => `${user.name} will be banned and blocked from signing in or using the API.`,
    confirmLabel: "Ban user",
  },
  unban: {
    title: "Unban this user?",
    message: (user) => `${user.name}'s ban will be lifted immediately.`,
    confirmLabel: "Unban user",
  },
  "reject-seller": {
    title: "Reject this pending seller?",
    message: (user) => `${user.name} will go back to a regular buyer account.`,
    confirmLabel: "Reject seller",
  },
  promote: {
    title: "Promote to seller?",
    message: (user) => `${user.name} will become an approved seller immediately.`,
    confirmLabel: "Promote to seller",
  },
  suspend: {
    title: "Suspend this seller?",
    message: (user) => `${user.name} will be blocked from creating or editing listings until reinstated.`,
    confirmLabel: "Suspend seller",
  },
  unsuspend: {
    title: "Reinstate this seller?",
    message: (user) => `${user.name}'s seller suspension will be lifted.`,
    confirmLabel: "Reinstate seller",
  },
};

/**
 * Admin actions for one user: ban/unban, approve/reject a pending
 * seller, suspend/reinstate a seller, promote a buyer. Calls
 * onUpdated(publicUser) after every successful action.
 */
export default function UserActions({ user, onUpdated }) {
  const toast = useToast();
  const [busy, setBusy] = useState("");
  const [confirmKind, setConfirmKind] = useState(null);
  const [reason, setReason] = useState("");

  const isPendingSeller = user.role === "seller" && user.sellerStatus === "pending";
  const isApprovedSeller = user.role === "seller" && user.sellerStatus === "approved";

  async function run(kind) {
    setBusy(kind);
    try {
      let result;
      let message;
      if (kind === "ban") {
        result = await apiFetch(`/admin/users/${user.id}/ban`, {
          method: "PATCH",
          body: reason.trim() ? { reason: reason.trim() } : {},
        });
        message = "User banned.";
      } else if (kind === "unban") {
        result = await apiFetch(`/admin/users/${user.id}/unban`, { method: "PATCH", body: {} });
        message = "User unbanned.";
      } else if (kind === "approve-seller") {
        result = await apiFetch(`/admin/sellers/${user.id}/approve`, { method: "PATCH", body: {} });
        message = "Seller approved. The user was notified.";
      } else if (kind === "reject-seller") {
        result = await apiFetch(`/admin/sellers/${user.id}/reject`, {
          method: "PATCH",
          body: reason.trim() ? { reason: reason.trim() } : {},
        });
        message = "Pending seller rejected and returned to buyer.";
      } else if (kind === "promote") {
        result = await apiFetch(`/admin/users/${user.id}/promote-to-seller`, { method: "PATCH", body: {} });
        message = "User promoted to approved seller.";
      } else if (kind === "suspend") {
        result = await apiFetch(`/admin/sellers/${user.id}/suspend`, {
          method: "PATCH",
          body: reason.trim() ? { reason: reason.trim() } : {},
        });
        message = "Seller suspended.";
      } else {
        result = await apiFetch(`/admin/sellers/${user.id}/unsuspend`, { method: "PATCH", body: {} });
        message = "Seller reinstated.";
      }
      onUpdated?.(result.data);
      toast.success(message, "Done");
      setConfirmKind(null);
      setReason("");
    } catch (err) {
      toast.error(err.message || "Action failed.");
      setConfirmKind(null);
    } finally {
      setBusy("");
    }
  }

  function openConfirm(kind) {
    setReason("");
    setConfirmKind(kind);
  }

  const btnBase =
    "inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition disabled:opacity-50";
  const needsReason = confirmKind === "ban" || confirmKind === "reject-seller" || confirmKind === "suspend";
  const copy = confirmKind ? CONFIRM_COPY[confirmKind] : null;

  return (
    <>
      <span className="flex flex-wrap gap-1.5">
        {isPendingSeller ? (
          <>
            <Button variant="ghost" size="raw"
              type="button"
              disabled={!!busy}
              onClick={() => run("approve-seller")}
              className={`${btnBase} bg-brand-700 text-white hover:bg-brand-600`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Approve Seller
            </Button>
            <Button variant="ghost" size="raw"
              type="button"
              disabled={!!busy}
              onClick={() => openConfirm("reject-seller")}
              className={`${btnBase} border border-red-300 text-red-600 hover:bg-red-50`}
            >
              <XCircle className="h-3.5 w-3.5" /> Reject Seller
            </Button>
          </>
        ) : user.role === "user" ? (
          <Button variant="ghost" size="raw"
            type="button"
            disabled={!!busy}
            onClick={() => openConfirm("promote")}
            className={`${btnBase} bg-brand-700 text-white hover:bg-brand-600`}
          >
            <Store className="h-3.5 w-3.5" /> Promote to Seller
          </Button>
        ) : null}

        {user.role === "seller" ? (
          user.sellerSuspended ? (
            <Button variant="ghost" size="raw"
              type="button"
              disabled={!!busy}
              onClick={() => openConfirm("unsuspend")}
              className={`${btnBase} border border-stone-300 text-stone-700 hover:border-brand-600 hover:text-brand-800`}
            >
              <Undo2 className="h-3.5 w-3.5" /> Reinstate Seller
            </Button>
          ) : (
            <Button variant="ghost" size="raw"
              type="button"
              disabled={!!busy}
              onClick={() => openConfirm("suspend")}
              className={`${btnBase} border border-amber-300 text-amber-700 hover:bg-amber-50`}
            >
              Suspend Seller
            </Button>
          )
        ) : null}

        {user.isBanned ? (
          <Button variant="ghost" size="raw"
            type="button"
            disabled={!!busy}
            onClick={() => openConfirm("unban")}
            className={`${btnBase} border border-stone-300 text-stone-700 hover:border-brand-600 hover:text-brand-800`}
          >
            Unban
          </Button>
        ) : (
          <Button variant="ghost" size="raw"
            type="button"
            disabled={!!busy}
            onClick={() => openConfirm("ban")}
            className={`${btnBase} border border-red-300 text-red-600 hover:bg-red-50`}
          >
            Ban
          </Button>
        )}
      </span>

      <ConfirmDialog
        open={!!confirmKind}
        title={copy?.title || ""}
        message={copy ? copy.message(user) : ""}
        confirmLabel={copy?.confirmLabel || "Confirm"}
        destructive={confirmKind === "ban"}
        loading={!!busy}
        onCancel={() => setConfirmKind(null)}
        onConfirm={() => confirmKind && run(confirmKind)}
      >
        {needsReason ? (
          <div className="mt-4">
            <Label htmlFor="user-action-reason" className="mb-1.5 block text-sm font-medium">
              Reason (optional, shown to the user)
            </Label>
            <Textarea
              id="user-action-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={3}
              maxLength={500}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-brand-600"
            />
          </div>
        ) : null}
      </ConfirmDialog>
    </>
  );
}
