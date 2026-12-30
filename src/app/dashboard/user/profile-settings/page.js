"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@heroui/react";
import { CheckCircle2 } from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20";
const labelClass = "block text-sm font-medium text-stone-700 mb-1.5";

function ProfileForm({ user }) {
  const router = useRouter();
  const [name, setName] = useState(user.name || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [address, setAddress] = useState(user.address || "");
  const [businessName, setBusinessName] = useState(user.businessName || "");
  const [businessDescription, setBusinessDescription] = useState(user.businessDescription || "");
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
    if (!response.ok || !body.url) throw new Error(body.message || "Profile image upload failed.");
    return body.url;
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setSaved(false);

    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      let image = user.image || undefined;
      if (imageFile) image = await uploadImage(imageFile);

      const { error: updateError } = await authClient.updateUser({
        name: name.trim(),
        ...(image ? { image } : {}),
        phone: phone.trim() || null,
        address: address.trim() || null,
        businessName: businessName.trim() || null,
        businessDescription: businessDescription.trim() || null,
      });

      if (updateError) {
        setError(updateError.message || "Could not update your profile.");
        return;
      }

      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(err.message || "Could not update your profile.");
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
            {(name || "?").slice(0, 1).toUpperCase()}
          </span>
        )}
        <div>
          <Label htmlFor="profile-image" className={labelClass}>Profile image (optional)</Label>
          <input id="profile-image" type="file" accept="image/*" onChange={onImageChange} className={inputClass} />
          <p className="mt-1 text-xs text-stone-500">Stored as profileImage via ImgBB upload.</p>
        </div>
      </div>

      <div>
        <Label htmlFor="profile-name" className={labelClass}>Name</Label>
        <Input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} className={inputClass} required />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="profile-phone" className={labelClass}>Phone</Label>
          <Input id="profile-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className={inputClass} />
        </div>
        <div>
          <Label htmlFor="profile-address" className={labelClass}>Address</Label>
          <Input id="profile-address" value={address} onChange={(event) => setAddress(event.target.value)} className={inputClass} />
        </div>
      </div>

      <div>
        <Label htmlFor="profile-business-name" className={labelClass}>Business name</Label>
        <Input id="profile-business-name" value={businessName} onChange={(event) => setBusinessName(event.target.value)} className={inputClass} />
      </div>

      <div>
        <Label htmlFor="profile-business-description" className={labelClass}>Business description</Label>
        <Textarea
          id="profile-business-description"
          value={businessDescription}
          onChange={(event) => setBusinessDescription(event.target.value)}
          rows={3}
          className={inputClass}
        />
      </div>

      <p className="text-xs text-stone-500">
        Email ({user.email}), role ({user.role}) and seller status
        {user.sellerStatus ? ` (${user.sellerStatus})` : ""} cannot be changed here.
      </p>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {saved ? (
        <p className="flex items-center gap-1.5 text-sm text-brand-700">
          <CheckCircle2 className="h-4 w-4" /> Profile updated.
        </p>
      ) : null}

      <Button type="submit" isDisabled={submitting} className="self-start">
        {submitting ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}

export default function ProfileSettingsPage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  if (isPending) {
    return <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6"><p className="text-sm text-stone-500">Loading…</p></main>;
  }

  if (!user) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold">Profile Settings</h1>
        <p className="mt-3 text-sm text-stone-600">
          Please <Link href="/login" className="underline">log in</Link> to edit your profile.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
      <h1 className="text-3xl font-bold">Profile Settings</h1>
      <p className="mb-6 mt-2 text-sm text-stone-500">
        Update your public profile information.
      </p>
      {/* Keyed by user id so the form initializes once session data is in. */}
      <ProfileForm key={user.id} user={user} />
    </main>
  );
}
