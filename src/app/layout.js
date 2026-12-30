import { Fraunces, Geist_Mono, Inter } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ToastProvider } from "@/components/Toasts";
import BechedawAssistant from "@/components/BechedawAssistant";
import "./globals.css";

// Brand type system: Fraunces for headings, Inter for body text.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Bechedaw.com — Buy & Sell Quality Items",
  description:
    "Bechedaw.com is a marketplace to buy and sell quality items through verified sellers. Browse listings, popular categories, and become a seller.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-stone-50 text-stone-900">
        <ToastProvider>
          <Navbar />
          <div className="flex flex-1 flex-col">{children}</div>
          <Footer />
          <BechedawAssistant />
        </ToastProvider>
      </body>
    </html>
  );
}
