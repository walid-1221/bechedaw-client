import Link from "next/link";
import {
  ArrowRight,
  BadgeDollarSign,
  Handshake,
  Headset,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  UserPlus,
} from "lucide-react";
import FeaturedListings from "@/components/FeaturedListings";
import CategoriesGrid from "@/components/CategoriesGrid";
import Testimonials from "@/components/Testimonials";
import MotionReveal from "@/components/MotionReveal";

const STEPS = [
  {
    Icon: UserPlus,
    title: "Create your account",
    text: "Sign up in a minute with your name, email and profile photo.",
  },
  {
    Icon: ShieldCheck,
    title: "Become an approved seller",
    text: "Apply with your business details and NID document. An admin reviews and approves you.",
  },
  {
    Icon: Upload,
    title: "Post your listing",
    text: "Add photos, a fair price and your location. Your listing goes live after approval.",
  },
  {
    Icon: Handshake,
    title: "Meet buyers & sell",
    text: "Buyers discover your listing, view counts grow, and you close the deal safely.",
  },
];

const PERKS = [
  {
    Icon: ShieldCheck,
    title: "Verified sellers",
    text: "Every seller is approved by an admin with ID documents before listing — buy with confidence.",
  },
  {
    Icon: BadgeDollarSign,
    title: "Fair, transparent prices",
    text: "Clear prices, honest conditions and no hidden surprises on any listing.",
  },
  {
    Icon: Search,
    title: "Find it faster",
    text: "Search titles and descriptions, filter by category, condition, location and price, and sort your way.",
  },
  {
    Icon: Headset,
    title: "Human support",
    text: "Questions about a listing or your account? Our team replies within one working day.",
  },
];

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <MotionReveal>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-brand-100">
              <Sparkles className="h-4 w-4 text-accent-400" /> Buy &amp; sell quality items near you
            </p>
            <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Turn unused items into income today
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-50/90 sm:text-lg">
              Bechedaw.com is the marketplace where verified sellers list quality
              products and buyers discover great deals — electronics, fashion,
              vehicles and more, all in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/dashboard/user/become-seller"
                className="inline-flex items-center gap-2 rounded-full bg-accent-400 px-7 py-3 text-sm font-bold text-stone-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-accent-500"
              >
                Start Selling <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/browse"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-7 py-3 text-sm font-bold text-white ring-1 ring-white/40 backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/20"
              >
                Explore Listings
              </Link>
            </div>
          </MotionReveal>

          <MotionReveal delay={0.15}>
            <dl className="mt-12 grid max-w-2xl grid-cols-3 gap-4 text-center sm:text-left">
              <div>
                <dt className="sr-only">Categories</dt>
                <dd className="text-2xl font-bold sm:text-3xl">6+</dd>
                <dd className="text-xs uppercase tracking-wide text-brand-100/80 sm:text-sm">Categories</dd>
              </div>
              <div>
                <dt className="sr-only">Reviewed listings</dt>
                <dd className="text-2xl font-bold sm:text-3xl">100%</dd>
                <dd className="text-xs uppercase tracking-wide text-brand-100/80 sm:text-sm">Listings reviewed</dd>
              </div>
              <div>
                <dt className="sr-only">Approved sellers</dt>
                <dd className="text-2xl font-bold sm:text-3xl">Verified</dd>
                <dd className="text-xs uppercase tracking-wide text-brand-100/80 sm:text-sm">Approved sellers</dd>
              </div>
            </dl>
          </MotionReveal>
        </div>
      </section>

      {/* Featured listings (API-driven, skeleton + empty states inside) */}
      <FeaturedListings />

      {/* How it works */}
      <section className="bg-brand-50">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <MotionReveal>
            <div className="mb-10 text-center">
              <p className="text-sm font-bold uppercase tracking-wider text-brand-700">
                Simple and safe
              </p>
              <h2 className="mt-1 text-3xl font-bold tracking-tight">How It Works</h2>
              <p className="mx-auto mt-2 max-w-xl text-stone-600">
                From sign-up to sold in four easy steps — for buyers and sellers alike.
              </p>
            </div>
          </MotionReveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <MotionReveal key={step.title} delay={index * 0.08}>
                <div className="relative h-full rounded-2xl border border-brand-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <span className="absolute right-5 top-4 text-4xl font-bold text-brand-50">
                    {index + 1}
                  </span>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-700 text-white">
                    <step.Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 font-bold">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{step.text}</p>
                </div>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Popular categories */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <MotionReveal>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-brand-700">
                Browse by category
              </p>
              <h2 className="mt-1 text-3xl font-bold tracking-tight">Popular Categories</h2>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
            >
              All categories <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </MotionReveal>
        <CategoriesGrid limit={6} />
      </section>

      {/* Testimonials from the latest buyer reviews */}
      <Testimonials />

      {/* Why choose us */}
      <section className="bg-stone-100">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <MotionReveal>
            <div className="mb-10 text-center">
              <p className="text-sm font-bold uppercase tracking-wider text-brand-700">
                Why Bechedaw.com
              </p>
              <h2 className="mt-1 text-3xl font-bold tracking-tight">Why Choose Us</h2>
            </div>
          </MotionReveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PERKS.map((perk, index) => (
              <MotionReveal key={perk.title} delay={index * 0.08}>
                <div className="h-full rounded-2xl bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                    <perk.Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 font-bold">{perk.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{perk.text}</p>
                </div>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Seller CTA */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <MotionReveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 to-brand-600 px-6 py-12 text-white shadow-xl sm:px-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent-400/25 blur-3xl" />
            <div className="relative max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight">Ready to sell your unused items?</h2>
              <p className="mt-3 leading-relaxed text-brand-50/90">
                Apply to become a verified seller in minutes. Once approved, post
                your listings and reach buyers looking for exactly what you have.
              </p>
              <Link
                href="/dashboard/user/become-seller"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent-400 px-7 py-3 text-sm font-bold text-stone-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-accent-500"
              >
                Start Selling <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </MotionReveal>
      </section>
    </main>
  );
}
