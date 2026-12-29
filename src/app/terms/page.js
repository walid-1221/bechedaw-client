import MotionReveal from "@/components/MotionReveal";

export const metadata = {
  title: "Terms & Conditions — Bechedaw.com",
  description: "The terms for using the Bechedaw.com marketplace.",
};

const SECTIONS = [
  {
    title: "1. Accounts",
    body: "You must register with accurate information (name, email and password) to buy or sell. You are responsible for keeping your credentials safe and for activity under your account. Bechedaw.com may suspend accounts that provide false information or misuse the platform.",
  },
  {
    title: "2. Sellers and listings",
    body: "To sell, you must submit a seller application with your business details and an ID document. An admin reviews every application and every listing before it becomes public. Listings must describe items accurately, including condition and price, and must not offer prohibited or illegal goods.",
  },
  {
    title: "3. Buying and meeting",
    body: "Bechedaw.com connects buyers and sellers. Buyers should inspect items before paying and meet in a safe, public place where possible. Never send advance payment by gift card or wire transfer to a stranger.",
  },
  {
    title: "4. Prohibited behaviour",
    body: "Misleading photos or descriptions, fraudulent listings, harassment of other users, and attempts to bypass seller verification are prohibited and may lead to listing removal or account suspension.",
  },
  {
    title: "5. Content and images",
    body: "By uploading photos (including profile and document images via our image proxy) you confirm you have the right to use them for your listings and profile on Bechedaw.com.",
  },
  {
    title: "6. Changes to these terms",
    body: "We may update these terms from time to time. Continued use of Bechedaw.com after changes are posted counts as acceptance of the updated terms.",
  },
];

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <MotionReveal>
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-brand-700">
            Legal
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">Terms &amp; Conditions</h1>
          <p className="mt-3 text-stone-600">
            Welcome to Bechedaw.com. By using this site you agree to the terms below.
          </p>
        </div>
      </MotionReveal>

      <div className="mt-8 flex flex-col gap-4">
        {SECTIONS.map((section, index) => (
          <MotionReveal key={section.title} delay={index * 0.04}>
            <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <h2 className="font-bold">{section.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{section.body}</p>
            </section>
          </MotionReveal>
        ))}
      </div>
    </main>
  );
}
