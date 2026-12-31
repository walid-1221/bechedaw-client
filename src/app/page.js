import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CreditCard,
  PackageCheck,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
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
    title: "Create your account (as Buyer or Seller)",
    text: "Sign up in a minute with your name, email and profile photo — choose Buyer to shop, or Seller to start selling.",
  },
  {
    Icon: Upload,
    title: "List your product or browse listings",
    text: "Sellers post photos, a fair price and their location (approved by an admin before going live); buyers browse with search, filters and categories.",
  },
  {
    Icon: CreditCard,
    title: "Complete a secure transaction",
    text: "Pay securely with Stripe in BDT. The seller ships your item and the order is confirmed once payment is verified.",
  },
  {
    Icon: PackageCheck,
    title: "Receive your product and leave a review",
    text: "Mark your order delivered when it arrives, then share a star rating and comment to help the community.",
  },
];

const PERKS = [
  {
    Icon: ShieldCheck,
    title: "Verified Sellers",
    text: "Every seller is approved by an admin with ID documents before listing — buy with confidence.",
  },
  {
    Icon: BadgeCheck,
    title: "Moderated Listings",
    text: "Each listing is reviewed by our team before it appears, so what you see meets our quality bar.",
  },
  {
    Icon: CreditCard,
    title: "Secure Payments",
    text: "Checkout is powered by Stripe in BDT; orders are confirmed only after payment is verified.",
  },
  {
    Icon: Star,
    title: "Community Reviews",
    text: "Only buyers of delivered orders can review, once per order — honest ratings you can trust.",
  },
  {
    Icon: Sparkles,
    title: "AI Shopping Assistant",
    text: "Bechedaw Assistant helps you find matching listings and answers questions about buying, selling and payments.",
  },
];

const HERO_IMAGES = [
  { src: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80", alt: "Smartphone for sale" },
  { src: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=700&q=80", alt: "Fabric sofa in a living room", offset: true },
  { src: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80", alt: "Colourful running sneakers", offset: true },
  { src: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=700&q=80", alt: "Laptop on a desk" },
];

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      {/* Hero — solid deep green, real product imagery, working search */}
      <section className="bg-brand-900 text-white">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <MotionReveal>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-brand-100 ring-1 ring-white/15">
              <Sparkles className="h-4 w-4 text-accent-400" /> Buy &amp; sell quality items near you
            </p>
            <h1 className="mt-5 max-w-2xl text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">
              Turn unused items into <span className="text-accent-400">income</span> today
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-brand-50/90 sm:text-lg">
              Bechedaw.com is the marketplace where verified sellers list quality
              products and buyers discover great deals — electronics, fashion,
              vehicles and more, all in one place.
            </p>

            <form
              action="/browse"
              className="mt-7 flex max-w-xl items-center gap-1 rounded-full bg-white p-1.5 shadow-lg"
            >
              <label htmlFor="hero-search" className="sr-only">Search listings</label>
              <Search className="ml-3 h-5 w-5 shrink-0 text-stone-400" />
              <input
                id="hero-search"
                name="search"
                type="search"
                placeholder="Search phones, sofas, bikes…"
                className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-sm text-stone-900 outline-none placeholder:text-stone-400"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-brand-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600"
              >
                Search
              </button>
            </form>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/dashboard/user/become-seller"
                className="inline-flex items-center gap-2 rounded-full bg-accent-400 px-7 py-3 text-sm font-bold text-stone-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-accent-500"
              >
                Start Selling <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/browse"
                className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white ring-1 ring-white/40 transition hover:-translate-y-0.5 hover:bg-white/10"
              >
                Explore Listings
              </Link>
            </div>

            <dl className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-white/15 pt-6">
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

          <MotionReveal delay={0.15}>
            <div className="relative">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {HERO_IMAGES.map((image) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={image.src}
                    src={image.src}
                    alt={image.alt}
                    loading="eager"
                    className={`h-44 w-full rounded-2xl object-cover shadow-xl ring-1 ring-white/20 sm:h-60 ${image.offset ? "translate-y-4 sm:translate-y-6" : ""}`}
                  />
                ))}
              </div>
              <div className="absolute -bottom-4 left-4 right-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-stone-900 shadow-xl sm:left-6 sm:right-auto">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-bold">Verified sellers</span>
                  <span className="block text-xs text-stone-500">Every listing is admin-reviewed before it goes live</span>
                </span>
              </div>
            </div>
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
              <h2 className="mt-1 text-3xl font-bold tracking-tight">How Bechedaw.com Works</h2>
              <p className="mx-auto mt-2 max-w-xl text-stone-600">
                From account to delivered — in four easy steps, whether you are buying or selling.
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

      {/* Popular categories — deep brand section, solid-coloured cards */}
      <section className="bg-brand-900">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <MotionReveal>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-accent-400">
                Browse by category
              </p>
              <h2 className="mt-1 text-3xl font-bold tracking-tight text-white">Popular Categories</h2>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-100 hover:text-white hover:underline"
            >
              All categories <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </MotionReveal>
        <CategoriesGrid limit={6} />
        </div>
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
              <h2 className="mt-1 text-3xl font-bold tracking-tight">Why Choose Bechedaw.com?</h2>
            </div>
          </MotionReveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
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
          <MotionReveal delay={0.1}>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { Icon: CreditCard, text: "Secure Stripe payments in BDT" },
                { Icon: ShieldCheck, text: "Admin-reviewed listings" },
                { Icon: Star, text: "Real buyer reviews & ratings" },
              ].map(({ Icon, text }) => (
                <div key={text} className="flex items-center justify-center gap-2.5 rounded-2xl border border-stone-200 bg-white px-4 py-3.5 text-sm font-semibold text-stone-700 shadow-sm">
                  <Icon className="h-5 w-5 shrink-0 text-brand-700" /> {text}
                </div>
              ))}
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* Seller CTA */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <MotionReveal>
          <div className="grid overflow-hidden rounded-3xl bg-brand-900 text-white shadow-xl lg:grid-cols-[1.15fr_1fr]">
            <div className="px-6 py-12 sm:px-10">
              <p className="text-sm font-bold uppercase tracking-wider text-accent-400">For sellers</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Ready to sell your unused items?</h2>
              <p className="mt-3 max-w-xl leading-relaxed text-brand-50/90">
                Apply to become a verified seller in minutes. Once approved, post
                your listings and reach buyers looking for exactly what you have.
              </p>
              <ul className="mt-5 flex max-w-xl flex-col gap-2.5 text-sm font-medium text-brand-50">
                {[
                  "Free to post once approved — no listing fees",
                  "Reach buyers across Bangladesh, Dhaka to Sylhet",
                  "Build trust with real buyer reviews and ratings",
                ].map((point) => (
                  <li key={point} className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-400 text-stone-900">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <Link
                href="/dashboard/user/become-seller"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-accent-400 px-7 py-3 text-sm font-bold text-stone-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-accent-500"
              >
                Start Selling <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1000&q=80"
              alt="Seller handing over a purchased item"
              loading="lazy"
              className="hidden h-full min-h-[280px] w-full object-cover lg:block"
            />
          </div>
        </MotionReveal>
      </section>
    </main>
  );
}
