"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@heroui/react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";
import { useToast } from "@/components/Toasts";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20";
const labelClass = "block text-sm font-medium text-stone-700 mb-1.5";

function SellerProfileForm({ user }) {
  const router = useRouter();
  const toast = useToast();
  const [businessName, setBusinessName] = useState(user.businessName || "");
  const [businessDescription, setBusinessDescription] = useState(user.businessDescription || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [address, setAddress] = useState(user.address || "");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(user.image || "");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function onImageChange(event) {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
    setImagePreview(file ? URL.createObjectURL(file) : user.image || "");
  }

  async function uploadImage(file) {
    const formData = new FormData();
    formData.append("image", file);
    const response = await fetch("/api/profile-image", { method: "POST", body: formData });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || !body.url) throw new Error(body.message || "Image upload failed.");
    return body.url;
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setSaved(false);

    if (businessName.trim().length < 2) {
      setError("Business name must be at least 2 characters long.");
      return;
    }
    if (phone.trim() && !/^[+0-9][0-9\s-]{6,19}$/.test(phone.trim())) {
      setError("Please enter a valid phone number, or leave it blank.");
      return;
    }
    if (businessDescription.trim().length > 2000) {
      setError("Business description must be at most 2000 characters.");
      return;
    }

    setSubmitting(true);
    try {
      let image = user.image || undefined;
      if (imageFile) image = await uploadImage(imageFile);

      const { error: updateError } = await authClient.updateUser({
        ...(image ? { image } : {}),
        phone: phone.trim() || null,
        address: address.trim() || null,
        businessName: businessName.trim(),
        businessDescription: businessDescription.trim() || null,
      });

      if (updateError) {
        setError(updateError.message || "Could not update your seller profile.");
        toast.error(updateError.message || "Could not update your seller profile.");
        return;
      }

      setSaved(true);
      toast.success("Your seller profile was updated.", "Profile saved");
      router.refresh();
    } catch (err) {
      setError(err.message || "Could not update your seller profile.");
      toast.error(err.message || "Could not update your seller profile.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
    >
      <div className="flex items-center gap-4">
        {imagePreview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imagePreview} alt="" className="h-20 w-20 rounded-full object-cover ring-2 ring-brand-100" />
        ) : (
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-700 text-2xl font-bold text-white">
            {(businessName || user.name || "?").slice(0, 1).toUpperCase()}
          </span>
        )}
        <div>
          <Label htmlFor="seller-image" className={labelClass}>Seller image (optional)</Label>
          <Input id="seller-image" type="file" accept="image/*" onChange={onImageChange} className={inputClass} />
          <p className="mt-1 text-xs text-stone-500">Uploaded via ImgBB and stored as your profileImage.</p>
        </div>
      </div>

      <div>
        <Label htmlFor="seller-business-name" className={labelClass}>Business name</Label>
        <Input
          id="seller-business-name"
          value={businessName}
          onChange={(event) => setBusinessName(event.target.value)}
          className={inputClass}
          autoComplete="organization"
          required
        />
      </div>

      <div>
        <Label htmlFor="seller-business-description" className={labelClass}>
          Business description <span className="font-normal text-stone-400">(optional)</span>
        </Label>
        <Textarea
          id="seller-business-description"
          value={businessDescription}
          onChange={(event) => setBusinessDescription(event.target.value)}
          rows={4}
          maxLength={2000}
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="seller-phone" className={labelClass}>Phone</Label>
          <Input
            id="seller-phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            className={inputClass}
            autoComplete="tel"
          />
        </div>
        <div>
          <Label htmlFor="seller-address" className={labelClass}>Address</Label>
          <Input
            id="seller-address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            className={inputClass}
            autoComplete="street-address"
          />
        </div>
      </div>

      <p className="text-xs text-stone-500">
        Account: {user.email} · Role: seller ({user.sellerStatus || "pending"})
        {user.sellerSuspended ? " · Suspended" : ""}
      </p>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {saved ? (
        <p className="flex items-center gap-1.5 text-sm text-brand-700">
          <CheckCircle2 className="h-4 w-4" /> Seller profile updated.
        </p>
      ) : null}

      <Button type="submit" isDisabled={submitting} className="self-start">
        {submitting ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Saving…
          </span>
        ) : (
          "Save seller profile"
        )}
      </Button>
    </form>
  );
}

export default function SellerProfilePage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  if (isPending) {
    return <p className="text-sm text-stone-500">Loading…</p>;
  }

  if (!user) {
    return (
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Seller Profile</h1>
        <p className="mt-3 text-sm text-stone-600">
          Please <Link href="/login" className="underline">log in</Link> to edit your seller profile.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Seller Profile</h1>
        <p className="mt-1 text-sm text-stone-500">
          Your business identity shown to buyers. Kept in sync with your account profile.
        </p>
      </div>
      <SellerProfileForm key={user.id} user={user} />
    </div>
  );
}
