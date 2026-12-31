"use client";

import { useState } from "react";
import { signIn } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

// Shown only when Google OAuth is configured on the server
// (GOOGLE_CLIENT_ID/SECRET in client/.env.local) and switched on
// for the browser with NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true.
// Clicking redirects to Google; Better Auth then returns the user
// to callbackURL (/dashboard redirects by role).
const GOOGLE_ENABLED = process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true";

function GoogleIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.07.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42A11.98 11.98 0 0 0 12 0 11.99 11.99 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  );
}

export default function GoogleAuthButton({
  label = "Continue with Google",
  onError,
  callbackURL,
}) {
  const [busy, setBusy] = useState(false);

  if (!GOOGLE_ENABLED) return null;

  async function onClick() {
    setBusy(true);
    onError?.("");
    try {
      // Return to the page the user came from (?next=… on /login, e.g.
      // a listing detail page) when present; otherwise the dashboard.
      const requested = new URLSearchParams(window.location.search).get("next");
      const safeNext =
        requested && requested.startsWith("/") && !requested.startsWith("//")
          ? requested
          : null;
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: callbackURL || safeNext || "/dashboard",
      });
      if (error) {
        onError?.(error.message || "Google sign-in failed. Please try again.");
        setBusy(false);
      }
      // On success the browser redirects to Google, then back to
      // /dashboard — no client-side navigation needed here.
    } catch {
      onError?.("Google sign-in failed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-zinc-200" />
        <span className="text-xs font-medium uppercase tracking-wide text-zinc-400">or</span>
        <span className="h-px flex-1 bg-zinc-200" />
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={onClick}
        disabled={busy}
        className="h-11 w-full border-zinc-300 bg-white text-sm text-zinc-700 hover:border-zinc-400 hover:text-zinc-900"
      >
        <GoogleIcon />
        {busy ? "Redirecting to Google…" : label}
      </Button>
    </div>
  );
}
