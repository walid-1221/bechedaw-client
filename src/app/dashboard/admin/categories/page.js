"use client";

import { useEffect, useState } from "react";
import { LayoutGrid, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@heroui/react";
import { apiFetch } from "@/lib/api";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/Toasts";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button as ShadcnButton } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20";
const labelClass = "block text-sm font-medium text-stone-700 mb-1.5";
const EMPTY_FORM = { name: "", description: "", image: "", isActive: true };

export default function AdminCategoriesPage() {
  const toast = useToast();
  const [categories, setCategories] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    try {
      const result = await apiFetch("/admin/categories");
      setCategories(result.data || []);
      setError("");
    } catch (err) {
      setCategories([]);
      setError(err.message || "Could not load categories.");
    }
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await apiFetch("/admin/categories");
        if (!cancelled) setCategories(result.data || []);
      } catch (err) {
        if (!cancelled) {
          setCategories([]);
          setError(err.message || "Could not load categories.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function startEdit(category) {
    setEditingId(category.id);
    setForm({
      name: category.name || "",
      description: category.description || "",
      image: category.image || "",
      isActive: category.isActive,
    });
    setError("");
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.name.trim().length < 2) {
      setError("Category name must be at least 2 characters long.");
      return;
    }
    if (form.image.trim() && !/^https?:\/\//.test(form.image.trim())) {
      setError("Image must be an http(s) URL, or leave it empty.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      image: form.image.trim() || null,
      isActive: form.isActive,
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await apiFetch(`/categories/${editingId}`, { method: "PATCH", body: payload });
        toast.success("Category updated.", "Category saved");
      } else {
        await apiFetch("/categories", { method: "POST", body: payload });
        toast.success("Category created.", "Category saved");
      }
      cancelEdit();
      await load();
    } catch (err) {
      setError(err.message || "Could not save the category.");
      toast.error(err.message || "Could not save the category.");
    } finally {
      setSubmitting(false);
    }
  }

  async function onDeleteConfirmed() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await apiFetch(`/categories/${toDelete.id}`, { method: "DELETE" });
      toast.success(`"${toDelete.name}" was deleted.`, "Category deleted");
      setToDelete(null);
      if (editingId === toDelete.id) cancelEdit();
      await load();
    } catch (err) {
      toast.error(err.message || "Could not delete this category.");
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Category Management</h1>
        <p className="mt-1 text-sm text-stone-500">
          Create, edit and delete marketplace categories. A category with
          listings cannot be deleted.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
      >
        <h2 className="font-bold">{editingId ? "Edit category" : "New category"}</h2>
        <div>
          <Label htmlFor="cat-name" className={labelClass}>Name</Label>
          <Input id="cat-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputClass} required />
        </div>
        <div>
          <Label htmlFor="cat-description" className={labelClass}>
            Description <span className="font-normal text-stone-400">(optional)</span>
          </Label>
          <Textarea id="cat-description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={3} className={inputClass} />
        </div>
        <div>
          <Label htmlFor="cat-image" className={labelClass}>
            Image URL <span className="font-normal text-stone-400">(optional)</span>
          </Label>
          <Input id="cat-image" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} placeholder="https://…" className={inputClass} />
        </div>
        <Label htmlFor="cat-active" className="flex items-center gap-2 text-sm">
          <Checkbox id="cat-active" checked={form.isActive} onCheckedChange={(checked) => setForm({ ...form, isActive: checked === true })} />
          Active
        </Label>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <div className="flex gap-2">
          <Button type="submit" isDisabled={submitting}>
            {submitting ? "Saving…" : editingId ? "Save changes" : "Create category"}
          </Button>
          {editingId ? (
            <ShadcnButton variant="ghost" size="raw"
              type="button"
              onClick={cancelEdit}
              className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-semibold transition hover:border-stone-400"
            >
              Cancel edit
            </ShadcnButton>
          ) : null}
        </div>
      </form>

      <div className="mt-6">
        {categories === null ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-20 rounded-2xl"  />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
            <LayoutGrid className="h-12 w-12 text-brand-700" />
            <h2 className="text-lg font-semibold">No categories yet</h2>
            <p className="max-w-sm text-sm text-stone-500">
              Create your first category above, or run the seed script (
              <code>npm run seed:categories</code> in <code>server/</code>) for the starter six.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {categories.map((category) => (
              <li
                key={category.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-lg font-bold text-brand-700">
                  {category.name.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {category.name}{" "}
                    <span className="text-xs font-normal text-stone-400">/{category.slug}</span>
                  </p>
                  <p className="truncate text-sm text-stone-500">
                    {category.description || "No description"}
                  </p>
                </div>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-800">
                  {category.listingCount || 0} approved
                </span>
                <span className="flex gap-2">
                  <ShadcnButton variant="ghost" size="raw"
                    type="button"
                    onClick={() => startEdit(category)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-3.5 py-1.5 text-sm font-medium transition hover:border-brand-600 hover:text-brand-800"
                  >
                    <Pencil className="h-4 w-4" /> Edit
                  </ShadcnButton>
                  <ShadcnButton variant="ghost" size="raw"
                    type="button"
                    onClick={() => setToDelete(category)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-3.5 py-1.5 text-sm font-medium text-red-600 transition hover:border-red-400 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" /> Delete
                  </ShadcnButton>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this category?"
        message={toDelete ? `"${toDelete.name}" will be permanently deleted. Categories with listings cannot be deleted.` : ""}
        confirmLabel="Delete category"
        destructive
        loading={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={onDeleteConfirmed}
      />
    </div>
  );
}
