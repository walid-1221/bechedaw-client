import Link from "next/link";

/**
 * Bechedaw.com logo mark — original inline SVG (no external image):
 * a price tag at the centre of two circular exchange arrows, on the
 * brand's deep-green rounded square. Suggests buying and selling
 * second-hand goods in a loop. Fixed brand colours keep it legible
 * on light and dark backgrounds, and the bold shapes stay clear
 * down to favicon size (see also src/app/icon.svg).
 */
export function LogoMark({ className = "h-10 w-10 shrink-0" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Bechedaw.com logo">
      <rect x="3" y="3" width="58" height="58" rx="14" fill="#063F31" />
      {/* Exchange cycle: two circular arrows */}
      <g fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 24 A16 16 0 0 1 46 24" />
        <path d="M38 19 L46 24 L43 32" strokeWidth="4.5" />
        <path d="M46 40 A16 16 0 0 1 18 40" />
        <path d="M26 45 L18 40 L21 32" strokeWidth="4.5" />
      </g>
      {/* Price tag */}
      <g transform="rotate(-16 33 33)">
        <path d="M25 26 h13 l9 7 -9 7 H25 z" fill="#FBBF24" />
        <circle cx="30.5" cy="33" r="2.4" fill="#063F31" />
      </g>
    </svg>
  );
}

/**
 * Shared site logo: mark + Fraunces wordmark. `tone="dark"` is for
 * dark footers. The wordmark truncates instead of overflowing on
 * very small screens (the mark always stays fully visible).
 */
export default function Logo({ tone = "light" }) {
  const dark = tone === "dark";
  return (
    <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5" aria-label="Bechedaw.com home">
      <LogoMark />
      <span
        className={`block min-w-0 truncate font-display text-[1.35rem] font-bold leading-none tracking-tight ${
          dark ? "text-white" : "text-stone-900"
        }`}
      >
        Bechedaw<span className={dark ? "text-accent-400" : "text-brand-700"}>.com</span>
      </span>
    </Link>
  );
}
