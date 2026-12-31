"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@heroui/react";
import { signUp } from "@/lib/auth-client";
import { getPasswordErrors, passwordChecks } from "@/lib/password-policy";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import GoogleAuthButton from "@/components/GoogleAuthButton";
import Logo from "@/components/Logo";

const inputClass =
  "w-full rounded-xl border border-zinc-300 bg-transparent px-3 py-2 outline-none focus:border-zinc-500";
const labelClass = "block text-sm font-medium mb-1";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [accountType, setAccountType] = useState("buy");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState("");

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  function onImageChange(event) {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
    setImagePreview(file ? URL.createObjectURL(file) : "");
  }

  async function uploadProfileImage(file) {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch("/api/profile-image", {
      method: "POST",
      body: formData,
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || !body.url) {
      throw new Error(body.message || "Profile image upload failed.");
    }
    return body.url;
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError("");

    const passwordErrors = getPasswordErrors(password);
    if (passwordErrors.length > 0) {
      setError(`Password must include ${passwordErrors.join(", ")}.`);
      return;
    }

    setSubmitting(true);
    try {
      let imageUrl;
      if (imageFile) {
        setStep("Uploading profile image to ImgBB…");
        imageUrl = await uploadProfileImage(imageFile);
      }

      setStep("Creating your account…");
      // Optional profile fields are only sent when filled; the server
      // defaults them to null. `image` is stored as profileImage
      // (user.fields mapping in src/lib/auth.js). wishlist starts [].
      const optional = {};
      if (phone.trim()) optional.phone = phone.trim();
      if (address.trim()) optional.address = address.trim();
      if (businessName.trim()) optional.businessName = businessName.trim();
      if (businessDescription.trim()) {
        optional.businessDescription = businessDescription.trim();
      }

      const { error: signUpError } = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: imageUrl,
        ...optional,
        // "buy" -> role "user"; "sell" -> role "seller", sellerStatus
        // "pending". Derived on the server in src/lib/auth.js.
        accountType,
        callbackURL: "/",
      });

      if (signUpError) {
        setError(signUpError.message || "Registration failed. Please try again.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
      setStep("");
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-3xl border border-stone-200 bg-white px-6 py-8 shadow-xl ring-1 ring-stone-200/60 sm:px-8"
      >
        <div className="mb-5">
          <Logo />
        </div>
        <h1 className="text-2xl font-bold">Register</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Already have an account?{" "}
          <Link href="/login" className="underline">
            Log in
          </Link>
        </p>

        <div className="mt-6 flex flex-col gap-4">
          <div>
            <Label htmlFor="name" className={labelClass}>
              Name
            </Label>
            <Input
              id="name"
              className={inputClass}
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              required
            />
          </div>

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
              autoComplete="new-password"
              required
            />
            <ul className="mt-2 flex flex-col gap-0.5 text-xs">
              {passwordChecks(password).map((check) => (
                <li
                  key={check.label}
                  className={check.ok ? "text-green-600" : "text-zinc-500"}
                >
                  {check.ok ? "✓" : "•"} {check.label}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <Label htmlFor="phone" className={labelClass}>
              Phone <span className="font-normal text-zinc-500">(optional)</span>
            </Label>
            <Input
              id="phone"
              type="tel"
              className={inputClass}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              autoComplete="tel"
            />
          </div>

          <div>
            <Label htmlFor="address" className={labelClass}>
              Address <span className="font-normal text-zinc-500">(optional)</span>
            </Label>
            <Input
              id="address"
              className={inputClass}
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              autoComplete="street-address"
            />
          </div>

          <div>
            <Label htmlFor="image" className={labelClass}>
              Profile image <span className="font-normal text-zinc-500">(optional, uploaded via ImgBB)</span>
            </Label>
            <Input
              id="image"
              type="file"
              accept="image/*"
              className={inputClass}
              onChange={onImageChange}
            />
            {imagePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imagePreview}
                alt="Profile preview"
                className="mt-2 h-20 w-20 rounded-full object-cover"
              />
            ) : null}
          </div>

          <fieldset>
            <legend className={labelClass}>I want to</legend>
            <div className="grid grid-cols-2 gap-3">
              <Label
                className={`cursor-pointer rounded-xl border px-4 py-3 text-sm ${
                  accountType === "buy"
                    ? "border-zinc-900"
                    : "border-zinc-300"
                }`}
              >
                <input
                  type="radio"
                  name="accountType"
                  value="buy"
                  checked={accountType === "buy"}
                  onChange={() => setAccountType("buy")}
                  className="mr-2"
                />
                <span className="font-medium">Buy</span>
                <span className="mt-1 block text-xs text-zinc-500">
                  Regular user account
                </span>
              </Label>
              <Label
                className={`cursor-pointer rounded-xl border px-4 py-3 text-sm ${
                  accountType === "sell"
                    ? "border-zinc-900"
                    : "border-zinc-300"
                }`}
              >
                <input
                  type="radio"
                  name="accountType"
                  value="sell"
                  checked={accountType === "sell"}
                  onChange={() => setAccountType("sell")}
                  className="mr-2"
                />
                <span className="font-medium">Sell</span>
                <span className="mt-1 block text-xs text-zinc-500">
                  Seller account, pending approval
                </span>
              </Label>
            </div>
          </fieldset>

          {accountType === "sell" ? (
            <>
              <div>
                <Label htmlFor="businessName" className={labelClass}>
                  Business name <span className="font-normal text-zinc-500">(optional)</span>
                </Label>
                <Input
                  id="businessName"
                  className={inputClass}
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  autoComplete="organization"
                />
              </div>

              <div>
                <Label htmlFor="businessDescription" className={labelClass}>
                  Business description{" "}
                  <span className="font-normal text-zinc-500">(optional)</span>
                </Label>
                <Textarea
                  id="businessDescription"
                  className={inputClass}
                  value={businessDescription}
                  onChange={(event) => setBusinessDescription(event.target.value)}
                  rows={3}
                />
              </div>
            </>
          ) : null}

          {error ? (
            <p className="text-sm text-red-600">{error}</p>
          ) : null}

          <Button type="submit" isDisabled={submitting} fullWidth>
            {submitting ? step || "Please wait…" : "Register"}
          </Button>

          <GoogleAuthButton label="Sign up with Google" onError={setError} />
        </div>
      </form>
    </main>
  );
}
