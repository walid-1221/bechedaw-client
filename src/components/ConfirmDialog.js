"use client";

import { useEffect } from "react";
import { motion } from "motion/react";
import { AlertTriangle, X } from "lucide-react";

/**
 * Confirmation modal used for destructive/admin actions.
 * Children (e.g. a reason textarea) render between message and buttons.
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  loading = false,
  onCancel,
  onConfirm,
  children,
}) {
  useEffect(() => {
    if (!open) return;
    function onKey(event) {
      if (event.key === "Escape") onCancel?.();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onCancel}
        className="absolute inset-0 bg-stone-950/60 backdrop-blur-[2px]"
      />
      <motion.div
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-full p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
        >
          <X className="h-5 w-5" />
        </button>

        <span
          className={`flex h-12 w-12 items-center justify-center rounded-full ${
            destructive
              ? "bg-red-50 text-red-600"
              : "bg-brand-50 text-brand-700"
          }`}
        >
          <AlertTriangle className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-lg font-bold">{title}</h2>
        {message ? (
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{message}</p>
        ) : null}

        {children}

        <div className="mt-6 flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 rounded-full border border-stone-300 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-stone-400 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 rounded-full py-2.5 text-sm font-semibold text-white transition disabled:opacity-50 ${
              destructive ? "bg-red-600 hover:bg-red-500" : "bg-brand-700 hover:bg-brand-600"
            }`}
          >
            {loading ? "Please wait…" : confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
