"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;

  useEffect(() => {
    if (isPending || !user) return;
    const target =
      user.role === "admin"
        ? "/dashboard/admin"
        : user.role === "seller"
          ? "/dashboard/seller"
          : "/dashboard/user";
    router.replace(target);
  }, [isPending, user, router]);

  return (
    <div className="flex items-center justify-center py-16">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-700" />
        <p className="text-sm text-stone-500">Opening your dashboard…</p>
      </div>
    </div>
  );
}
