"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@heroui/react";
import { signIn } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import GoogleAuthButton from "@/components/GoogleAuthButton";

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

    const { error: signInError } = await signIn.email({
      email: email.trim(),
      password,
      callbackURL: "/",
    });

    setSubmitting(false);

    if (signInError) {
      setError(signInError.message || "Login failed. Please try again.");
      return;
    }

    // Dashboard guards / Buy Now send signed-out visitors here with
    // ?next=…; honor same-site return paths, everything else goes home.
    const next = new URLSearchParams(window.location.search).get("next");
    router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : "/");
    router.refresh();
  }

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-2xl border border-zinc-200 px-6 py-6"
      >
        <h1 className="text-2xl font-bold">Login</h1>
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
      </form>
    </main>
  );
}
