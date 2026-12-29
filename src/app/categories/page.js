import CategoriesGrid from "@/components/CategoriesGrid";
import MotionReveal from "@/components/MotionReveal";

export const metadata = {
  title: "Categories — Bechedaw.com",
  description: "Browse listings by category on Bechedaw.com.",
};

export default function CategoriesPage() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <MotionReveal>
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-wider text-brand-700">
            Find what you need
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Categories</h1>
          <p className="mt-2 max-w-2xl text-stone-600">
            Explore approved listings grouped by category. Counts show how many
            approved listings are live in each one.
          </p>
        </div>
      </MotionReveal>
      <CategoriesGrid />
    </main>
  );
}
