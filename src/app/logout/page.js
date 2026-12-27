"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "@/lib/auth-client";

export default function LogoutPage() {
  const router = useRouter();
  const [done, setDone] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    signOut()
      .catch(() => {})
      .finally(() => {
        setDone(true);
        router.refresh();
      });
  }, [router]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <h1 className="text-2xl font-bold">
        {done ? "You have been logged out" : "Logging out…"}
      </h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Your session has ended. See you again soon.
      </p>
      <div className="flex gap-4 text-sm">
        <Link href="/login" className="underline">
          Log in again
        </Link>
        <Link href="/" className="underline">
          Go home
        </Link>
      </div>
    </main>
  );
}
