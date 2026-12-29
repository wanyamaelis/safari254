"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TextField, VisibilitySwitch } from "./form-field";

const EMPTY_FORM = {
  name: "",
  count: "",
  image: "",
  href: "/hotels",
  isActive: true,
};

function toFormValues(item) {
  if (!item) return { ...EMPTY_FORM };

  return {
    name: item.name || "",
    count: item.count || "",
    image: item.image || "",
    href: item.href || "/hotels",
    isActive: item.isActive !== false,
  };
}

function isValidHttpUrl(value) {
  try {
    const url = new URL(String(value).trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function PropertyTypeFormDialog({ open, onOpenChange, item, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const isEditing = Boolean(item?.id);

  useEffect(() => {
    if (!open) return;
    setForm(toFormValues(item));
    setErrors({});
    setPreviewFailed(false);
    setSaving(false);
  }, [open, item]);

  const updateField = (field) => (event) => {
    const { value } = event.target;
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
    if (field === "image") setPreviewFailed(false);
  };

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setErrors({});

    try {
      await onSave(
        {
          name: form.name.trim(),
          count: form.count.trim(),
          image: form.image.trim(),
          href: form.href.trim(),
          isActive: form.isActive,
        },
        item?.id,
      );
      onOpenChange(false);
    } catch (error) {
      setErrors(error.errors || {});
      toast.error(error.message || "Couldn't save this property type.");
    } finally {
      setSaving(false);
    }
  }

  const hasValidImage = isValidHttpUrl(form.image);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!saving) onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-h-[92vh] w-[calc(100vw-1.5rem)] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-900">
            {isEditing ? "Edit property type" : "Add property type"}
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500">
            {isEditing
              ? "Update how this property type appears in the Browse by property type section."
              : "Create a new card for the Browse by property type section."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <TextField
            id="ptype-name"
            label="Property type name"
            required
            error={errors.name}
            placeholder="Luxury Safari Lodges"
            value={form.name}
            onChange={updateField("name")}
          />
          <TextField
            id="ptype-count"
            label="Count label"
            error={errors.count}
            hint="Short label under the name, e.g. 420 lodges."
            placeholder="420 lodges"
            value={form.count}
            onChange={updateField("count")}
          />
          <TextField
            id="ptype-href"
            label="Link"
            error={errors.href}
            hint="Where the card sends visitors. Use a path like /hotels or a full http(s) URL."
            placeholder="/hotels"
            value={form.href}
            onChange={updateField("href")}
          />
          <TextField
            id="ptype-image"
            label="Image URL"
            required
            error={errors.image}
            hint="Direct link to a landscape photo (https://…)."
            type="url"
            inputMode="url"
            placeholder="https://images.unsplash.com/photo-…"
            value={form.image}
            onChange={updateField("image")}
          />
          {hasValidImage && !previewFailed ? (
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              <Image
                src={form.image.trim()}
                alt="Preview of the property type image"
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, 512px"
                className="object-cover"
                onError={() => setPreviewFailed(true)}
              />
            </div>
          ) : hasValidImage && previewFailed ? (
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-amber-700">
              <ImageOff className="h-3.5 w-3.5" />
              This image couldn&apos;t be loaded. Check that the URL still works.
            </p>
          ) : null}

          <VisibilitySwitch
            id="ptype-active"
            checked={form.isActive}
            onCheckedChange={(checked) =>
              setForm((previous) => ({ ...previous, isActive: checked }))
            }
            label="Show on homepage"
            description="Hidden property types stay saved but are removed from the homepage."
          />

          <DialogFooter className="gap-2 border-t border-slate-200 pt-4 sm:justify-end">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              disabled={saving}
              className="h-10 rounded-[4px] border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-[4px] bg-[#006ce4] px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0057b8] disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Add property type"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
