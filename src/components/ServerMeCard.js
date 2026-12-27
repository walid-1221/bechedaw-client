"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient, useSession } from "@/lib/auth-client";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Shows the Express server's view of the signed-in user.
// Flow: Better Auth session cookie -> authClient.token() (JWT plugin)
// -> GET {NEXT_PUBLIC_API_URL}/me with Authorization: Bearer <jwt>,
// where the server verifies the JWT via JWKS and loads the user from MongoDB.
export default function ServerMeCard() {
  const { data: session, isPending } = useSession();
  const [me, setMe] = useState(null);
  const [error, setError] = useState("");
  const [loadingMe, setLoadingMe] = useState(false);

  useEffect(() => {
    if (!session?.user) return;

    let cancelled = false;

    async function loadMe() {
      setLoadingMe(true);
      setError("");
      try {
        const { data: tokenData, error: tokenError } = await authClient.token();
        if (tokenError || !tokenData?.token) {
          throw new Error("Could not get a JWT for the API server.");
        }
        const response = await fetch(`${apiUrl}/me`, {
          headers: { Authorization: `Bearer ${tokenData.token}` },
        });
        const body = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(body.message || `Server returned ${response.status}.`);
        }
        if (!cancelled) setMe(body.user);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof TypeError
              ? "Could not reach the API server. Is server/ running on the API URL above?"
              : err.message
          );
        }
      } finally {
        if (!cancelled) setLoadingMe(false);
      }
    }

    loadMe();
    return () => {
      cancelled = true;
    };
  }, [session?.user]);

  return (
    <section className="w-full max-w-xl rounded-2xl border border-zinc-200 px-6 py-5 text-left dark:border-zinc-800">
      <h2 className="mb-2 text-base font-semibold">Express server view of you — GET /api/me</h2>
      {isPending ? (
        <p className="text-sm text-zinc-500">Loading session…</p>
      ) : !session?.user ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          You are signed out.{" "}
          <Link href="/register" className="underline">
            Register
          </Link>{" "}
          or{" "}
          <Link href="/login" className="underline">
            log in
          </Link>{" "}
          to see what the API server loads for your account.
        </p>
      ) : loadingMe ? (
        <p className="text-sm text-zinc-500">Asking the API server who you are…</p>
      ) : error ? (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      ) : me ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-zinc-500 dark:text-zinc-400">Name</dt>
          <dd>{me.name}</dd>
          <dt className="text-zinc-500 dark:text-zinc-400">Email</dt>
          <dd>{me.email}</dd>
          <dt className="text-zinc-500 dark:text-zinc-400">Role</dt>
          <dd>{me.role}</dd>
          <dt className="text-zinc-500 dark:text-zinc-400">Seller status</dt>
          <dd>{me.sellerStatus || "— (buyer)"}</dd>
          <dt className="text-zinc-500 dark:text-zinc-400">Banned</dt>
          <dd>{me.isBanned ? "Yes" : "No"}</dd>
          {me.businessName ? (
            <>
              <dt className="text-zinc-500 dark:text-zinc-400">Business</dt>
              <dd>{me.businessName}</dd>
            </>
          ) : null}
        </dl>
      ) : null}
    </section>
  );
}
