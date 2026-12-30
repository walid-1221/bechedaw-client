"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, FileCheck2, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/components/ListingCard";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/Toasts";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const selectClass =
  "rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-600";
const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

export default function AdminSellerApplicationsPage() {
  const toast = useToast();
  const [applications, setApplications] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [rejectTarget, setRejectTarget] = useState(null);
  const [reason, setReason] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setError("");
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (status !== "all") params.set("status", status);
      try {
        const result = await apiFetch(`/seller-applications?${params.toString()}`);
        if (cancelled) return;
        setApplications(result.data || []);
        setPagination(result.pagination || { page, limit: 10, total: 0, totalPages: 1 });
      } catch (err) {
        if (cancelled) return;
        setApplications([]);
        setError(err.message || "Could not load applications.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [status, page]);

  async function runDecision(application, kind) {
    setBusyId(application.id);
    try {
      const result =
        kind === "approve"
          ? await apiFetch(`/seller-applications/${application.id}/approve`, { method: "PATCH", body: {} })
          : await apiFetch(`/seller-applications/${application.id}/reject`, {
              method: "PATCH",
              body: reason.trim() ? { reason: reason.trim() } : {},
            });
      setApplications((prev) => (prev || []).map((item) => (item.id === application.id ? result.data : item)));
      toast.success(
        kind === "approve"
          ? "Application approved. The user is now an approved seller and was notified."
          : "Application rejected. The user was notified.",
        kind === "approve" ? "Seller approved" : "Seller application rejected"
      );
      setRejectTarget(null);
      setReason("");
    } catch (err) {
      toast.error(err.message || "Decision failed.");
      setRejectTarget(null);
    } finally {
      setBusyId("");
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Seller Applications</h1>
        <p className="mt-1 text-sm text-stone-500">
          Review Become-a-Seller applications. Approving makes the user an
          approved seller; rejecting keeps them as a buyer.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2.5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <Label htmlFor="app-status" className="text-sm font-medium text-stone-600">
          Status
        </Label>
        <Select value={status} onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}>
          <SelectTrigger id="app-status" className={`${selectClass} w-auto`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="all">All statuses</SelectItem>
          </SelectContent>
        </Select>
        <span className="ml-auto text-sm text-stone-500">
          {applications === null ? "Loading…" : `${pagination.total} application(s)`}
        </span>
      </div>

      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      {applications === null ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-36 rounded-2xl"  />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <FileCheck2 className="h-12 w-12 text-brand-700" />
          <h2 className="text-lg font-semibold">No {status === "all" ? "" : `${status} `}applications</h2>
          <p className="max-w-sm text-sm text-stone-500">
            Applications submitted from the Become a Seller page will appear here.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {applications.map((application) => (
            <li
              key={application.id}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-bold">{application.businessName}</h2>
                  <p className="text-xs text-stone-400">
                    Applicant ID: {String(application.userId || "").slice(0, 8)}… · Submitted {formatDate(application.createdAt)}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${STATUS_STYLES[application.status] || ""}`}>
                  {application.status}
                </span>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                {application.businessDescription}
              </p>

              {application.documentImage ? (
                <p className="mt-2 text-sm">
                  <a href={application.documentImage} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-700 underline">
                    View NID/document image
                  </a>
                </p>
              ) : null}

              {application.status !== "pending" ? (
                <p className="mt-2 text-xs text-stone-500">
                  Reviewed by {String(application.reviewedBy || "—").slice(0, 8)}… on {formatDate(application.reviewedAt)}
                  {application.rejectionReason ? ` · Reason: ${application.rejectionReason}` : ""}
                </p>
              ) : null}

              {application.status === "pending" ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button variant="ghost" size="raw"
                    type="button"
                    disabled={busyId === application.id}
                    onClick={() => runDecision(application, "approve")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Approve Seller
                  </Button>
                  <Button variant="ghost" size="raw"
                    type="button"
                    disabled={busyId === application.id}
                    onClick={() => {
                      setReason("");
                      setRejectTarget(application);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" /> Reject
                  </Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      {applications && applications.length > 0 && pagination.totalPages > 1 ? (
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

      <ConfirmDialog
        open={!!rejectTarget}
        title="Reject this application?"
        message={rejectTarget ? `"${rejectTarget.businessName}" will stay a buyer account. The applicant will be notified.` : ""}
        confirmLabel="Reject application"
        destructive
        loading={!!busyId}
        onCancel={() => setRejectTarget(null)}
        onConfirm={() => rejectTarget && runDecision(rejectTarget, "reject")}
      >
        <div className="mt-4">
          <Label htmlFor="reject-reason" className="mb-1.5 block text-sm font-medium">
            Reason (optional, shown to the applicant)
          </Label>
          <Textarea
            id="reject-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={3}
            maxLength={500}
            placeholder="e.g. The NID image is blurry — please resubmit a clearer photo."
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-brand-600"
          />
        </div>
      </ConfirmDialog>
    </div>
  );
}
