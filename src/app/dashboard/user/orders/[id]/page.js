"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  MapPin,
  PackageSearch,
  ReceiptText,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useToast } from "@/components/Toasts";
import ConfirmDialog from "@/components/ConfirmDialog";
import { ORDER_STATUS_STYLES } from "@/components/OrdersList";
import { formatBDT, formatDate } from "@/components/ListingCard";
import { Button } from "@/components/ui/button";

const TIMELINE_STEPS = [
  { key: "pending", label: "Payment pending" },
  { key: "confirmed", label: "Order confirmed" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];
const STATUS_INDEX = { pending: 0, confirmed: 1, shipped: 2, delivered: 3 };

function OrderDetailsContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const paymentParam = searchParams.get("payment");
  const { data: session } = useSession();
  const user = session?.user;
  const toast = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyAction, setBusyAction] = useState("");
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  async function load() {
    try {
      const result = await apiFetch(`/orders/${params.id}`);
      setData(result.data || null);
      setError("");
    } catch (err) {
      setError(err.message || "Could not load this order.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await apiFetch(`/orders/${params.id}`);
        if (!cancelled) {
          setData(result.data || null);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load this order.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  async function runAction(action, successMessage) {
    setBusyAction(action);
    try {
      const result = await apiFetch(`/orders/${params.id}/${action}`, { method: "PATCH", body: {} });
      setData((prev) => (prev ? { ...prev, order: result.data } : prev));
      toast.success(successMessage);
      setShowCancelConfirm(false);
    } catch (err) {
      toast.error(err.message || "Action failed.");
      setShowCancelConfirm(false);
    } finally {
      setBusyAction("");
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="h-9 w-56 animate-pulse rounded bg-stone-200" />
        <div className="h-40 animate-pulse rounded-3xl bg-stone-200" />
        <div className="h-64 animate-pulse rounded-3xl bg-stone-200" />
      </div>
    );
  }

  if (error || !data?.order) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
        <PackageSearch className="h-12 w-12 text-brand-700" />
        <h1 className="text-lg font-semibold">Order not found</h1>
        <p className="max-w-sm text-sm text-red-600">{error || "This order doesn't exist."}</p>
        <Link href="/dashboard/user/orders" className="mt-2 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600">
          Back to my orders
        </Link>
      </div>
    );
  }

  const { order, payment } = data;
  const isBuyer = user && String(order.buyerId) === user.id;
  const isSeller = user && String(order.sellerId) === user.id;
  const isAdmin = user?.role === "admin";
  const currentStep = STATUS_INDEX[order.status] ?? -1;
  const isClosed = order.status === "cancelled" || order.status === "refunded";

  return (
    <div>
      <Link href="/dashboard/user/orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to orders
      </Link>

      {paymentParam === "success" ? (
        <p className="mt-4 flex items-center gap-2 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          Payment successful — your order is confirmed.
        </p>
      ) : paymentParam === "cancelled" ? (
        <p className="mt-4 flex items-center gap-2 rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm font-medium text-stone-700">
          <XCircle className="h-5 w-5 shrink-0 text-stone-400" />
          Checkout was cancelled and this order was cancelled.
        </p>
      ) : paymentParam === "failed" ? (
        <p className="mt-4 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <XCircle className="h-5 w-5 shrink-0" />
          Payment could not be completed for this order.
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{order.listingTitle}</h1>
          <p className="mt-1 text-sm text-stone-500">
            Ordered {formatDate(order.createdAt)} · Transaction {order.transactionId}
          </p>
        </div>
        <Badge className={`rounded-full px-3.5 py-1.5 text-sm font-bold capitalize ${ORDER_STATUS_STYLES[order.status] || ""}`}>
          {order.status}
        </Badge>
      </div>

      {/* Timeline */}
      <section className="mt-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="font-bold">Order timeline</h2>
        {isClosed ? (
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-stone-100 px-4 py-2 text-sm font-semibold capitalize text-stone-700">
            <XCircle className="h-4 w-4" /> This order was {order.status}
            {order.cancelledAt ? ` on ${formatDate(order.cancelledAt)}` : ""}
            {order.refundedAt ? ` on ${formatDate(order.refundedAt)}` : ""}
          </p>
        ) : (
          <ol className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {TIMELINE_STEPS.map((step, index) => {
              const reached = index <= currentStep;
              const date =
                step.key === "pending" ? order.createdAt :
                step.key === "confirmed" ? order.paidAt :
                step.key === "shipped" ? order.shippedAt :
                order.deliveredAt;
              return (
                <li key={step.key} className="flex flex-col gap-1.5">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                    reached ? "bg-brand-700 text-white" : "bg-stone-100 text-stone-400"
                  }`}>
                    {reached ? <CheckCircle2 className="h-5 w-5" /> : index + 1}
                  </span>
                  <span className={`text-sm font-semibold ${reached ? "text-stone-900" : "text-stone-400"}`}>
                    {step.label}
                  </span>
                  <span className="text-xs text-stone-400">{date ? formatDate(date) : "—"}</span>
                </li>
              );
            })}
          </ol>
        )}

        <div className="mt-5 flex flex-wrap gap-2 border-t border-stone-100 pt-4">
          {isSeller && order.status === "confirmed" ? (
            <Button variant="ghost" size="raw"
              type="button"
              disabled={!!busyAction}
              onClick={() => runAction("ship", "Order marked as shipped.")}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
            >
              <Truck className="h-4 w-4" /> {busyAction === "ship" ? "Please wait…" : "Mark as Shipped"}
            </Button>
          ) : null}
          {isBuyer && order.status === "shipped" ? (
            <Button variant="ghost" size="raw"
              type="button"
              disabled={!!busyAction}
              onClick={() => runAction("deliver", "Order marked as delivered. Thank you!")}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" /> {busyAction === "deliver" ? "Please wait…" : "Mark as Delivered"}
            </Button>
          ) : null}
          {isBuyer && order.status === "pending" ? (
            <Button variant="ghost" size="raw"
              type="button"
              disabled={!!busyAction}
              onClick={() => setShowCancelConfirm(true)}
              className="rounded-full border border-red-300 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              Cancel pending order
            </Button>
          ) : null}
          {!isBuyer && !isSeller && isAdmin ? (
            <span className="text-sm text-stone-500">Viewing as admin.</span>
          ) : null}
        </div>
      </section>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        {/* Receipt */}
        <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 font-bold">
            <ReceiptText className="h-5 w-5 text-brand-700" /> Receipt
          </h2>
          <div className="mt-4 flex gap-3">
            {order.listingImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={order.listingImage} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
            ) : (
              <span className="h-16 w-20 shrink-0 rounded-xl bg-brand-50" />
            )}
            <div>
              <p className="font-semibold">{order.listingTitle}</p>
              <p className="text-sm text-stone-500">Qty 1 · Seller: {order.sellerName || "Seller"}</p>
            </div>
          </div>
          <dl className="mt-4 flex flex-col gap-2 border-t border-dashed border-stone-200 pt-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-stone-500">Transaction ID</dt>
              <dd className="break-all text-right font-mono text-xs sm:text-sm">{order.transactionId}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-stone-500">Payment status</dt>
              <dd className="font-semibold capitalize">{payment?.status || "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-stone-500">Method</dt>
              <dd className="inline-flex items-center gap-1.5 font-medium"><CreditCard className="h-4 w-4" /> Stripe</dd>
            </div>
            {payment?.stripePaymentIntentId ? (
              <div className="flex justify-between gap-3">
                <dt className="text-stone-500">Payment intent</dt>
                <dd className="break-all text-right font-mono text-xs sm:text-sm">{payment.stripePaymentIntentId}</dd>
              </div>
            ) : null}
            {payment?.paidAt ? (
              <div className="flex justify-between">
                <dt className="text-stone-500">Paid at</dt>
                <dd className="font-medium">{formatDate(payment.paidAt)}</dd>
              </div>
            ) : null}
            {payment?.refundId ? (
              <div className="flex justify-between gap-3">
                <dt className="text-stone-500">Refund ID</dt>
                <dd className="break-all text-right font-mono text-xs sm:text-sm">{payment.refundId}</dd>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-stone-100 pt-2 text-base">
              <dt className="font-bold">Total paid</dt>
              <dd className="font-bold text-brand-700">{formatBDT(order.amount)}</dd>
            </div>
          </dl>
        </section>

        {/* Shipping + parties */}
        <div className="flex flex-col gap-6">
          <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-bold">
              <MapPin className="h-5 w-5 text-brand-700" /> Shipping address
            </h2>
            {order.shippingAddress ? (
              <address className="mt-3 text-sm not-italic leading-relaxed text-stone-600">
                <span className="font-semibold text-stone-900">{order.shippingAddress.fullName}</span>
                <br />
                {order.shippingAddress.address}
                <br />
                {order.shippingAddress.city}
                {order.shippingAddress.postalCode ? ` ${order.shippingAddress.postalCode}` : ""}
                <br />
                {order.shippingAddress.country}
                <br />
                {order.shippingAddress.phone}
              </address>
            ) : (
              <p className="mt-2 text-sm text-stone-500">No shipping address recorded.</p>
            )}
          </section>

          <section className="rounded-3xl border border-brand-100 bg-brand-50 p-6">
            <h2 className="flex items-center gap-2 font-bold text-brand-900">
              <ShieldCheck className="h-5 w-5" /> Order parties
            </h2>
            <dl className="mt-3 flex flex-col gap-1.5 text-sm">
              <div className="flex justify-between"><dt className="text-stone-500">Buyer</dt><dd className="font-medium">{order.buyerName || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-stone-500">Seller</dt><dd className="font-medium">{order.sellerName || "—"}</dd></div>
            </dl>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={showCancelConfirm}
        title="Cancel this pending order?"
        message="This order hasn't been paid yet. Cancelling will free the listing for other buyers."
        confirmLabel="Cancel order"
        destructive
        loading={busyAction === "cancel"}
        onCancel={() => setShowCancelConfirm(false)}
        onConfirm={() => runAction("cancel", "Order cancelled.")}
      />
    </div>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-4">
          <div className="h-9 w-56 animate-pulse rounded bg-stone-200" />
          <div className="h-64 animate-pulse rounded-3xl bg-stone-200" />
        </div>
      }
    >
      <OrderDetailsContent />
    </Suspense>
  );
}
