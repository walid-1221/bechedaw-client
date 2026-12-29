"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@heroui/react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

const inputClass =
  "w-full rounded-xl border border-zinc-300 bg-transparent px-3 py-2 outline-none focus:border-zinc-500 dark:border-zinc-700";
const labelClass = "block text-sm font-medium mb-1";
const cardClass =
  "w-full rounded-2xl border border-zinc-200 px-6 py-6 dark:border-zinc-800";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

export default function BecomeSellerPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const user = session?.user;
  const userId = user?.id;

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notifications, setNotifications] = useState([]);

  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [documentFile, setDocumentFile] = useState(null);
  const [documentPreview, setDocumentPreview] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState("");

  // Fetch-only helpers (no setState): callers apply the results after
  // awaiting, from the effect callback or an event handler.
  async function fetchStatusData() {
    const result = await apiFetch("/seller-applications/me");
    let notificationsData = [];
    // Notifications are a nice-to-have here; never block the page on them.
    try {
      const notificationsResult = await apiFetch("/notifications/me?limit=5");
      notificationsData = notificationsResult.data || [];
    } catch {
      notificationsData = [];
    }
    return { application: result.data || null, notifications: notificationsData };
  }

  useEffect(() => {
    if (sessionPending || !userId) {
      // Signed-out state is derived from the session below; the
      // loading flag only gates the signed-in status fetch.
      return;
    }

    let cancelled = false;

    async function loadStatus() {
      try {
        const data = await fetchStatusData();
        if (!cancelled) {
          setLoadError("");
          setApplication(data.application);
          setNotifications(data.notifications);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message || "Could not load your application status.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadStatus();
    return () => {
      cancelled = true;
    };
  }, [sessionPending, userId]);

  useEffect(() => {
    return () => {
      if (documentPreview) URL.revokeObjectURL(documentPreview);
    };
  }, [documentPreview]);

  function onDocumentChange(event) {
    const file = event.target.files?.[0] || null;
    setDocumentFile(file);
    setDocumentPreview(file ? URL.createObjectURL(file) : "");
  }

  async function uploadDocument(file) {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch("/api/profile-image", {
      method: "POST",
      body: formData,
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || !body.url) {
      throw new Error(body.message || "Document upload failed.");
    }
    return body.url;
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError("");

    if (businessName.trim().length < 2) {
      setError("Business name must be at least 2 characters long.");
      return;
    }
    if (businessDescription.trim().length < 10) {
      setError("Business description must be at least 10 characters long.");
      return;
    }
    if (!documentFile) {
      setError("Please choose your NID/document image.");
      return;
    }

    setSubmitting(true);
    try {
      setStep("Uploading your document…");
      const documentImage = await uploadDocument(documentFile);

      setStep("Submitting your application…");
      const result = await apiFetch("/seller-applications", {
        method: "POST",
        body: {
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
          documentImage,
        },
      });

      setApplication(result.data || null);
      setDocumentFile(null);
      setDocumentPreview("");
      router.refresh();
    } catch (err) {
      setError(err.message || "Could not submit your application.");
      // e.g. a pending application already exists — refresh the status view.
      try {
        const data = await fetchStatusData();
        setApplication(data.application);
        setNotifications(data.notifications);
      } catch {
        // Keep showing the submit error above.
      }
    } finally {
      setSubmitting(false);
      setStep("");
    }
  }

  if (sessionPending || (user && loading)) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-10">
        <p className="text-sm text-zinc-500">Loading…</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-6 py-10">
        <h1 className="text-3xl font-bold">Become a Seller</h1>
        <div className={cardClass}>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            You need to be logged in to apply to become a seller.
          </p>
          <p className="mt-3 text-sm">
            <Link href="/login" className="underline">
              Log in
            </Link>{" "}
            or{" "}
            <Link href="/register" className="underline">
              register
            </Link>
          </p>
        </div>
      </main>
    );
  }

  const isApprovedSeller =
    user.role === "seller" && user.sellerStatus === "approved";
  const status = application?.status || (isApprovedSeller ? "approved" : null);
  const showForm = !status || status === "rejected";

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-10">
      <div>
        <h1 className="text-3xl font-bold">Become a Seller</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Submit your business details and NID/document image. An admin reviews
          every application — approval makes you an approved seller who can
          create listings.
        </p>
      </div>

      {loadError ? (
        <p className="text-sm text-red-600 dark:text-red-400">{loadError}</p>
      ) : null}

      {status ? (
        <section className={cardClass}>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-semibold">Application status</h2>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_STYLES[status]}`}
            >
              {status}
            </span>
          </div>

          {application ? (
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-zinc-500 dark:text-zinc-400">Business</dt>
              <dd>{application.businessName}</dd>
              <dt className="text-zinc-500 dark:text-zinc-400">Description</dt>
              <dd>{application.businessDescription}</dd>
              <dt className="text-zinc-500 dark:text-zinc-400">Document</dt>
              <dd>
                {application.documentImage ? (
                  <a href={application.documentImage} target="_blank" rel="noopener noreferrer" className="underline">
                    View NID/document image
                  </a>
                ) : (
                  "—"
                )}
              </dd>
              <dt className="text-zinc-500 dark:text-zinc-400">Submitted</dt>
              <dd>{formatDate(application.createdAt)}</dd>
              {application.reviewedAt ? (
                <>
                  <dt className="text-zinc-500 dark:text-zinc-400">Reviewed</dt>
                  <dd>{formatDate(application.reviewedAt)}</dd>
                </>
              ) : null}
              {application.status === "rejected" && application.rejectionReason ? (
                <>
                  <dt className="text-zinc-500 dark:text-zinc-400">Reason</dt>
                  <dd>{application.rejectionReason}</dd>
                </>
              ) : null}
            </dl>
          ) : (
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Your seller account is approved. You can now create listings.
            </p>
          )}

          {status === "pending" ? (
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
              Your application is under review. We&apos;ll notify you here once an
              admin decides.
            </p>
          ) : null}
          {status === "approved" ? (
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
              Congratulations — you are an approved seller and can submit listings
              for approval.
            </p>
          ) : null}
        </section>
      ) : null}

      {showForm ? (
        <form onSubmit={onSubmit} className={cardClass}>
          <h2 className="text-lg font-semibold">
            {status === "rejected" ? "Apply again" : "Seller application"}
          </h2>
          {status === "rejected" ? (
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Your previous application was rejected. You can submit a new one
              below.
            </p>
          ) : null}

          <div className="mt-5 flex flex-col gap-4">
            <div>
              <label htmlFor="businessName" className={labelClass}>
                Business name
              </label>
              <input
                id="businessName"
                className={inputClass}
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="businessDescription" className={labelClass}>
                Business description
              </label>
              <textarea
                id="businessDescription"
                className={inputClass}
                value={businessDescription}
                onChange={(event) => setBusinessDescription(event.target.value)}
                rows={4}
                required
              />
            </div>

            <div>
              <label htmlFor="documentImage" className={labelClass}>
                NID / document image
              </label>
              <input
                id="documentImage"
                type="file"
                accept="image/*"
                className={inputClass}
                onChange={onDocumentChange}
                required
              />
              {documentPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={documentPreview}
                  alt="Document preview"
                  className="mt-2 h-28 rounded-xl object-cover"
                />
              ) : null}
            </div>

            {error ? (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            ) : null}

            <Button type="submit" isDisabled={submitting} fullWidth>
              {submitting ? step || "Please wait…" : "Submit application"}
            </Button>
          </div>
        </form>
      ) : null}

      {notifications.length > 0 ? (
        <section className={cardClass}>
          <h2 className="text-lg font-semibold">Recent notifications</h2>
          <ul className="mt-3 flex flex-col gap-3">
            {notifications.map((notification) => (
              <li key={notification.id} className="text-sm">
                <span className="font-medium">
                  {notification.title}
                  {!notification.isRead ? " • new" : ""}
                </span>
                <span className="block text-zinc-600 dark:text-zinc-400">
                  {notification.message}
                </span>
                <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                  {formatDate(notification.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
