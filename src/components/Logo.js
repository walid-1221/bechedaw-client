import Link from "next/link";
import { ShoppingBag } from "lucide-react";

/**
 * Bechedaw.com logo: solid deep-green rounded mark with a shopping
 * bag, next to the serif wordmark. `tone="dark"` is for dark footers.
 */
export default function Logo({ tone = "light" }) {
  const dark = tone === "dark";
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Bechedaw.com home">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm ring-1 ring-brand-800">
        <ShoppingBag className="h-5 w-5" strokeWidth={2.2} />
      </span>
      <span
        className={`font-display text-[1.35rem] font-bold leading-none tracking-tight ${
          dark ? "text-white" : "text-stone-900"
        }`}
      >
        Bechedaw<span className={dark ? "text-accent-400" : "text-brand-700"}>.com</span>
      </span>
    </Link>
  );
}
