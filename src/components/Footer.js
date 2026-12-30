"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send, ShoppingBag } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

function XLogo({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
  );
}

function FacebookLogo({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.6-1.5h1.3V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.5v3h2.8V21h3.2Z" />
    </svg>
  );
}

function InstagramLogo({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInLogo({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M6.94 8.5v9H4V8.5h2.94ZM5.47 7.18a1.72 1.72 0 1 1 0-3.44 1.72 1.72 0 0 1 0 3.44ZM12 8.5v1.36c.45-.76 1.6-1.56 3.34-1.56 2.42 0 3.66 1.55 3.66 4.62v4.58h-2.94v-4.3c0-1.03-.02-2.35-1.43-2.35-1.43 0-1.65 1.12-1.65 2.28v4.37H10v-9h2Z" />
    </svg>
  );
}

const SOCIALS = [
  { label: "Bechedaw.com on X", href: "https://x.com", Icon: XLogo },
  { label: "Bechedaw.com on Facebook", href: "https://facebook.com", Icon: FacebookLogo },
  { label: "Bechedaw.com on Instagram", href: "https://instagram.com", Icon: InstagramLogo },
  { label: "Bechedaw.com on LinkedIn", href: "https://linkedin.com", Icon: LinkedInLogo },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function onSubscribe(event) {
    event.preventDefault();
    setError("");
    const trimmed = email.trim();
    if (!trimmed.includes("@") || !trimmed.includes(".")) {
      setError("Please enter a valid email address.");
      return;
    }
    setMessage("Thanks for subscribing — welcome to Bechedaw.com deals!");
    setEmail("");
  }

  const linkClass =
    "text-sm text-stone-400 transition hover:text-brand-500";

  return (
    <footer className="bg-stone-950 text-stone-300">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-white">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              Bechedaw<span className="text-brand-500">.com</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone-400">
            Your trusted marketplace to buy and sell quality items. List your
            unused treasures, discover great deals near you, and trade with
            verified sellers.
          </p>
          <div className="mt-5 flex gap-2">
            {SOCIALS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-800 text-stone-300 transition hover:bg-brand-700 hover:text-white"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Quick links">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Quick Links</h3>
          <ul className="mt-4 flex flex-col gap-2.5">
            <li><Link href="/" className={linkClass}>Home</Link></li>
            <li><Link href="/browse" className={linkClass}>Browse Listings</Link></li>
            <li><Link href="/categories" className={linkClass}>Categories</Link></li>
            <li><Link href="/dashboard/user/become-seller" className={linkClass}>Become a Seller</Link></li>
          </ul>
        </nav>

        <nav aria-label="Company">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Company</h3>
          <ul className="mt-4 flex flex-col gap-2.5">
            <li><Link href="/about" className={linkClass}>About Us</Link></li>
            <li><Link href="/contact" className={linkClass}>Contact</Link></li>
            <li><Link href="/terms" className={linkClass}>Terms &amp; Conditions</Link></li>
          </ul>
          <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-white">Contact Info</h3>
          <ul className="mt-3 flex flex-col gap-2.5 text-sm text-stone-400">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
              123 Market Street, Dhaka, Bangladesh
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-brand-500" />
              <a href="mailto:hello@bechedaw.com" className="hover:text-brand-500">hello@bechedaw.com</a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-brand-500" /> +880 1234-567890
            </li>
            <li className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-brand-500" /> Sat–Thu, 9 AM – 8 PM
            </li>
          </ul>
        </nav>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Newsletter</h3>
          <p className="mt-4 text-sm leading-relaxed text-stone-400">
            Get the newest listings and best deals in your inbox. No spam —
            unsubscribe anytime.
          </p>
          <form onSubmit={onSubscribe} className="mt-4" noValidate>
            <Label htmlFor="newsletter-email" className="sr-only">
              Email address
            </Label>
            <div className="flex overflow-hidden rounded-full border border-stone-700 bg-stone-900 focus-within:border-brand-500">
              <Input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Your email address"
                className="w-full bg-transparent px-4 py-2.5 text-sm text-white outline-none placeholder:text-stone-500"
              />
              <Button variant="ghost" size="raw"
                type="submit"
                className="flex shrink-0 items-center gap-1.5 bg-brand-700 px-4 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Subscribe</span>
              </Button>
            </div>
            {error ? <p className="mt-2 text-sm text-red-400">{error}</p> : null}
            {message ? (
              <p className="mt-2 flex items-center gap-1.5 text-sm text-brand-500">
                <CheckCircle2 className="h-4 w-4 shrink-0" /> {message}
              </p>
            ) : null}
          </form>
        </div>
      </div>

      <div className="border-t border-stone-800">
        <p className="mx-auto w-full max-w-7xl px-4 py-5 text-center text-sm text-stone-500 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} Bechedaw.com. All rights reserved. Made for Assignment 10.
        </p>
      </div>
    </footer>
  );
}
