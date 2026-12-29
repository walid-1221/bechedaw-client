"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";

function roleLabel(user) {
  if (user?.role === "seller") {
    return user.sellerStatus === "approved"
      ? "Seller (approved)"
      : `Seller (${user.sellerStatus || "pending"})`;
  }
  return user?.role || "User";
}

export default function AuthNav() {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  if (isPending) {
    return <span className="text-sm text-zinc-500">Loading…</span>;
  }

  if (!user) {
    return (
      <nav className="flex items-center gap-3 text-sm">
        <Link href="/login" className="hover:underline">
          Login
        </Link>
        <Link
          href="/register"
          className="rounded-full bg-foreground px-4 py-1.5 text-background hover:opacity-90"
        >
          Register
        </Link>
      </nav>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <div className="flex items-center gap-2">
        {user.image ? (
          // ImgBB URL stored by Better Auth at registration.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.image}
            alt=""
            className="h-8 w-8 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-200 font-semibold dark:bg-zinc-800">
            {(user.name || "?").slice(0, 1).toUpperCase()}
          </span>
        )}
        <span className="hidden sm:block">
          <span className="block font-medium leading-tight">{user.name}</span>
          <span className="block text-xs leading-tight text-zinc-500 dark:text-zinc-400">
            {roleLabel(user)}
          </span>
        </span>
      </div>
      <Link href="/dashboard/user/become-seller" className="hidden hover:underline md:inline">
        Become a Seller
      </Link>
      <Link href="/logout" className="hover:underline">
        Logout
      </Link>
    </div>
  );
}
