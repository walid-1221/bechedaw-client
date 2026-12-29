import Link from "next/link";
import { ArrowRight, BadgeDollarSign, ShieldCheck, ShoppingBag } from "lucide-react";
import MotionReveal from "@/components/MotionReveal";

export const metadata = {
  title: "About Us — Bechedaw.com",
  description: "Learn what Bechedaw.com is and how our verified marketplace works.",
};

const VALUES = [
  {
    Icon: ShieldCheck,
    title: "Trust first",
    text: "Sellers verify their identity with documents, and admins approve every listing before it goes public.",
  },
  {
    Icon: BadgeDollarSign,
    title: "Fair prices",
    text: "No inflated markups or hidden fees — sellers set honest prices and buyers see exactly what they pay for.",
  },
  {
    Icon: ShoppingBag,
    title: "Built for everyone",
    text: "Whether you are clearing space at home or hunting for your next great find, Bechedaw.com keeps it simple.",
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <MotionReveal>
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-wider text-brand-700">
            About us
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">A marketplace built on trust</h1>
          <p className="mt-4 leading-relaxed text-stone-600">
            Bechedaw.com helps people buy and sell quality items safely. Anyone can
            browse our categories and listings, and every seller goes through a
            verification step — business details and an ID document reviewed by
            our team — before they can list anything. Every listing is reviewed
            before it appears publicly, so what you see is what you get.
          </p>
          <p className="mt-3 leading-relaxed text-stone-600">
            From electronics and fashion to vehicles and home goods, our growing
            community of verified sellers makes finding a fair deal fast — and
            turning your unused items into income even faster.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/browse"
              className="inline-flex items-center gap-2 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              Explore Listings <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard/user/become-seller"
              className="inline-flex items-center gap-2 rounded-full border border-stone-300 px-6 py-2.5 text-sm font-semibold transition hover:border-brand-600 hover:text-brand-800"
            >
              Become a Seller
            </Link>
          </div>
        </div>
      </MotionReveal>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {VALUES.map((value, index) => (
          <MotionReveal key={value.title} delay={index * 0.08}>
            <div className="h-full rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <value.Icon className="h-6 w-6" />
              </span>
              <h2 className="mt-4 text-lg font-bold">{value.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{value.text}</p>
            </div>
          </MotionReveal>
        ))}
      </div>
    </main>
  );
}
