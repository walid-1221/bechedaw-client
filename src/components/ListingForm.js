"use client";

import { useEffect, useState } from "react";
import { Button } from "@heroui/react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { publicFetch } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button as ShadcnButton } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20";
const labelClass = "block text-sm font-medium text-stone-700 mb-1.5";
const MAX_IMAGES = 10;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

async function uploadImage(file) {
  const formData = new FormData();
  formData.append("image", file);
  const response = await fetch("/api/profile-image", { method: "POST", body: formData });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.url) {
    throw new Error(body.message || `Upload failed for ${file.name}.`);
  }
  return body.url;
}

/**
 * Create/edit listing form. Existing images can be kept/removed;
 * newly picked files are uploaded through the ImgBB proxy
 * (/api/profile-image) at submit time, then onSubmit receives the
 * final payload (including the merged images array).
 */
export default function ListingForm({ initialListing = null, submitLabel, onSubmit }) {
  const [title, setTitle] = useState(initialListing?.title || "");
  const [description, setDescription] = useState(initialListing?.description || "");
  const [categoryId, setCategoryId] = useState(initialListing?.categoryId || "");
  const [condition, setCondition] = useState(initialListing?.condition || "used");
  const [price, setPrice] = useState(initialListing?.price ?? "");
  const [location, setLocation] = useState(initialListing?.location || "");
  const [existingImages, setExistingImages] = useState(initialListing?.images || []);
  const [newFiles, setNewFiles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [error, setError] = useState("");
  const [step, setStep] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    publicFetch("/categories")
      .then((json) => {
        if (!cancelled) setCategories(json.data || []);
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      })
      .finally(() => {
        if (!cancelled) setCategoriesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function onFilesSelected(event) {
    const selected = [...(event.target.files || [])];
    setError("");
    const room = MAX_IMAGES - existingImages.length - newFiles.length;
    const accepted = [];
    for (const file of selected) {
      if (!file.type.startsWith("image/")) {
        setError(`"${file.name}" is not an image file.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        setError(`"${file.name}" is larger than 10 MB.`);
        continue;
      }
      if (accepted.length < room) accepted.push(file);
    }
    if (selected.length > accepted.length && !error) {
      setError(`You can add at most ${MAX_IMAGES} images in total.`);
    }
    setNewFiles((prev) =>
      [...prev, ...accepted].map((file, index) => ({
        file,
        preview: URL.createObjectURL(file),
        key: `${file.name}-${file.size}-${index}`,
      }))
    );
    event.target.value = "";
  }

  function removeNewFile(key) {
    setNewFiles((prev) => {
      const removed = prev.find((item) => item.key === key);
      if (removed) URL.revokeObjectURL(removed.preview);
      return prev.filter((item) => item.key !== key);
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (title.trim().length < 3) {
      setError("Title must be at least 3 characters long.");
      return;
    }
    if (description.trim().length < 10) {
      setError("Description must be at least 10 characters long.");
      return;
    }
    if (!categoryId) {
      setError("Please choose a category.");
      return;
    }
    const priceValue = Number(price);
    if (!Number.isFinite(priceValue) || priceValue <= 0) {
      setError("Price must be a number greater than 0.");
      return;
    }
    if (location.trim().length < 2) {
      setError("Please enter a location.");
      return;
    }
    if (existingImages.length + newFiles.length === 0) {
      setError("Please add at least one image for your listing.");
      return;
    }

    setSubmitting(true);
    try {
      const uploadedUrls = [];
      for (let i = 0; i < newFiles.length; i += 1) {
        setStep(`Uploading image ${i + 1} of ${newFiles.length}…`);
        uploadedUrls.push(await uploadImage(newFiles[i].file));
      }

      setStep("Saving your listing…");
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        categoryId,
        condition,
        price: priceValue,
        location: location.trim(),
        images: [...existingImages, ...uploadedUrls],
      });
    } catch (err) {
      setError(err.message || "Could not save the listing. Please try again.");
    } finally {
      setSubmitting(false);
      setStep("");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
    >
      <div>
        <Label htmlFor="listing-title" className={labelClass}>Title</Label>
        <Input
          id="listing-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Sony Headphones Pro"
          className={inputClass}
          required
        />
      </div>

      <div>
        <Label htmlFor="listing-description" className={labelClass}>Description</Label>
        <Textarea
          id="listing-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={5}
          placeholder="Describe the item, its condition, what's included…"
          className={inputClass}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="listing-category" className={labelClass}>Category</Label>
          <Select value={categoryId || undefined} onValueChange={setCategoryId} required>
            <SelectTrigger id="listing-category" className={inputClass}>
              <SelectValue placeholder={categoriesLoading ? "Loading categories…" : "Choose a category"} />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="listing-condition" className={labelClass}>Condition</Label>
          <Select value={condition} onValueChange={(value) => setCondition(value)}>
            <SelectTrigger id="listing-condition" className={inputClass}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="like-new">Like new</SelectItem>
              <SelectItem value="used">Used</SelectItem>
              <SelectItem value="refurbished">Refurbished</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="listing-price" className={labelClass}>Price ($)</Label>
          <Input
            id="listing-price"
            type="number"
            min="0.01"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="0.00"
            className={inputClass}
            required
          />
        </div>
        <div>
          <Label htmlFor="listing-location" className={labelClass}>Location</Label>
          <Input
            id="listing-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="e.g. Dhaka"
            className={inputClass}
            required
          />
        </div>
      </div>

      <div>
        <Label htmlFor="listing-images" className={labelClass}>
          Images <span className="font-normal text-stone-400">(up to {MAX_IMAGES}, first is the cover)</span>
        </Label>
        <div className="flex flex-wrap gap-3">
          {existingImages.map((url, index) => (
            <span key={`existing-${url}-${index}`} className="group relative h-24 w-32 overflow-hidden rounded-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="h-full w-full object-cover" />
              <ShadcnButton variant="ghost" size="raw"
                type="button"
                onClick={() => setExistingImages((prev) => prev.filter((_, i) => i !== index))}
                aria-label="Remove image"
                className="absolute right-1.5 top-1.5 rounded-full bg-stone-950/70 p-1 text-white transition hover:bg-red-600"
              >
                <X className="h-3.5 w-3.5" />
              </ShadcnButton>
            </span>
          ))}
          {newFiles.map((item) => (
            <span key={item.key} className="relative h-24 w-32 overflow-hidden rounded-xl ring-2 ring-brand-600 ring-offset-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.preview} alt="" className="h-full w-full object-cover" />
              <ShadcnButton variant="ghost" size="raw"
                type="button"
                onClick={() => removeNewFile(item.key)}
                aria-label="Remove image"
                className="absolute right-1.5 top-1.5 rounded-full bg-stone-950/70 p-1 text-white transition hover:bg-red-600"
              >
                <X className="h-3.5 w-3.5" />
              </ShadcnButton>
            </span>
          ))}
          <Label
            htmlFor="listing-images"
            className="flex h-24 w-32 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-stone-300 text-xs font-medium text-stone-500 transition hover:border-brand-600 hover:text-brand-800"
          >
            <ImagePlus className="h-6 w-6" />
            Add images
          </Label>
        </div>
        <input
          id="listing-images"
          type="file"
          accept="image/*"
          multiple
          onChange={onFilesSelected}
          className="sr-only"
        />
        <p className="mt-1.5 text-xs text-stone-500">
          Images are uploaded through our ImgBB proxy when you save (max 10 MB each).
        </p>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <Button type="submit" isDisabled={submitting} className="self-start">
        {submitting ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> {step || "Saving…"}
          </span>
        ) : (
          submitLabel
        )}
      </Button>
    </form>
  );
}
