"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const ToastContext = createContext(null);

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
};

const STYLES = {
  success: "border-brand-200 text-brand-800",
  error: "border-red-200 text-red-800",
  info: "border-stone-200 text-stone-800",
};

const ICON_STYLES = {
  success: "text-brand-600",
  error: "text-red-500",
  info: "text-brand-700",
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (type, message, title) => {
      const id = nextId.current++;
      setToasts((prev) => [...prev.slice(-3), { id, type, message, title }]);
      setTimeout(() => dismiss(id), 4500);
    },
    [dismiss]
  );

  const value = {
    success: (message, title) => push("success", message, title),
    error: (message, title) => push("error", message, title),
    info: (message, title) => push("info", message, title),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
        <AnimatePresence>
          {toasts.map((toast) => {
            const Icon = ICONS[toast.type] || Info;
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, x: 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 60 }}
                transition={{ duration: 0.25 }}
                className={`pointer-events-auto flex items-start gap-2.5 rounded-2xl border bg-white p-3.5 shadow-xl ${STYLES[toast.type] || STYLES.info}`}
                role="status"
              >
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${ICON_STYLES[toast.type] || ""}`} />
                <div className="min-w-0 flex-1">
                  {toast.title ? <p className="text-sm font-bold">{toast.title}</p> : null}
                  <p className="text-sm leading-snug">{toast.message}</p>
                </div>
                <Button variant="ghost" size="raw"
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  aria-label="Dismiss notification"
                  className="rounded-full p-1 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
                >
                  <X className="h-4 w-4" />
                </Button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
