"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@heroui/react";
import { signIn } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import GoogleAuthButton from "@/components/GoogleAuthButton";
import Logo from "@/components/Logo";

const inputClass =
  "w-full rounded-xl border border-zinc-300 bg-transparent px-3 py-2 outline-none focus:border-zinc-500";
const labelClass = "block text-sm font-medium mb-1";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    // Dashboard guards / listing actions send signed-out visitors here
    // with ?next=…; honor same-site return paths, everything else goes
    // home. The same target is passed as Better Auth's callbackURL so
    // its post-login navigation cannot race/override the return path
    // (e.g. back to the exact listing the user came from).
    const nextParam = new URLSearchParams(window.location.search).get("next");
    const target =
      nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
        ? nextParam
        : "/";

    const { error: signInError } = await signIn.email({
      email: email.trim(),
      password,
      callbackURL: target,
    });

    setSubmitting(false);

    if (signInError) {
      setError(signInError.message || "Login failed. Please try again.");
      return;
    }

    router.push(target);
    router.refresh();
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
      <form
        onSubmit={onSubmit}
        className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl lg:grid-cols-2"
      >
        <div className="relative hidden lg:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80"
            alt="Smartphone listed for sale on Bechedaw.com"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-brand-900/85 p-6 text-white">
            <p className="font-display text-2xl font-bold leading-snug">Buy &amp; sell quality items near you</p>
            <p className="mt-1.5 text-sm leading-relaxed text-brand-100">
              Verified sellers, admin-reviewed listings and secure BDT payments — all in one marketplace.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8">
        <div className="mb-5">
          <Logo />
        </div>
        <h1 className="text-3xl font-bold">Login</h1>
        <p className="mt-1 text-sm text-zinc-500">
          No account yet?{" "}
          <Link href="/register" className="underline">
            Register
          </Link>
        </p>

        <div className="mt-6 flex flex-col gap-4">
          <div>
            <Label htmlFor="email" className={labelClass}>
              Email
            </Label>
            <Input
              id="email"
              type="email"
              className={inputClass}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div>
            <Label htmlFor="password" className={labelClass}>
              Password
            </Label>
            <Input
              id="password"
              type="password"
              className={inputClass}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error ? (
            <p className="text-sm text-red-600">{error}</p>
          ) : null}

          <Button type="submit" isDisabled={submitting} fullWidth>
            {submitting ? "Logging in…" : "Login"}
          </Button>

          <GoogleAuthButton label="Continue with Google" onError={setError} />
        </div>
        </div>
      </form>
    </main>
  );
}
