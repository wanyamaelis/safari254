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
import {
  FormField,
  TextField,
  VisibilitySwitch,
  adminTextareaClass,
} from "./form-field";

const EMPTY_FORM = {
  name: "",
  slug: "",
  city: "",
  country: "",
  region: "",
  category: "",
  badge: "",
  image: "",
  rating: "9.0",
  ratingLabel: "Wonderful",
  reviewsCount: "0",
  startingPrice: "0",
  bestSeason: "",
  tagline: "",
  highlights: "",
  verifiedLodges: "0",
  isActive: true,
};

function toFormValues(item) {
  if (!item) return { ...EMPTY_FORM };

  return {
    name: item.name || "",
    slug: item.slug || "",
    city: item.city || "",
    country: item.country || "",
    region: item.region || "",
    category: item.category || "",
    badge: item.badge || "",
    image: item.image || "",
    rating: Number.isFinite(item.rating)
      ? String(Math.round(item.rating * 10) / 10)
      : "",
    ratingLabel: item.ratingLabel || "",
    reviewsCount: String(item.reviewsCount ?? ""),
    startingPrice: String(item.startingPrice ?? ""),
    bestSeason: item.bestSeason || "",
    tagline: item.tagline || "",
    highlights: (item.highlights || []).join("\n"),
    verifiedLodges: String(item.verifiedLodges ?? ""),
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

export function DestinationFormDialog({ open, onOpenChange, item, onSave }) {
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
          slug: form.slug.trim(),
          name: form.name.trim(),
          city: form.city.trim(),
          country: form.country.trim(),
          region: form.region.trim(),
          category: form.category.trim(),
          badge: form.badge.trim(),
          image: form.image.trim(),
          rating: form.rating,
          ratingLabel: form.ratingLabel.trim(),
          reviewsCount: form.reviewsCount,
          startingPrice: form.startingPrice,
          bestSeason: form.bestSeason.trim(),
          tagline: form.tagline.trim(),
          highlights: form.highlights,
          verifiedLodges: form.verifiedLodges,
          isActive: form.isActive,
        },
        item?.id,
      );
      onOpenChange(false);
    } catch (error) {
      setErrors(error.errors || {});
      toast.error(error.message || "Couldn't save this destination.");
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
      <DialogContent className="max-h-[92vh] w-[calc(100vw-1.5rem)] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-900">
            {isEditing ? "Edit safari destination" : "Add safari destination"}
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500">
            {isEditing
              ? "Update how this destination appears in the homepage carousel."
              : "Create a new destination card for the homepage carousel."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <fieldset className="space-y-4">
            <legend className="w-full border-b border-slate-200 pb-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
              Destination details
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="dest-name"
                label="Destination name"
                required
                error={errors.name}
                placeholder="e.g. Maasai Mara National Reserve"
                value={form.name}
                onChange={updateField("name")}
                className="sm:col-span-2"
              />
              <TextField
                id="dest-slug"
                label="Slug"
                error={errors.slug}
                hint={
                  isEditing
                    ? "Short unique key used to identify this destination."
                    : "Leave blank to build one from the name."
                }
                placeholder="maasai-mara"
                value={form.slug}
                onChange={updateField("slug")}
              />
              <TextField
                id="dest-country"
                label="Country"
                required
                error={errors.country}
                placeholder="Kenya"
                value={form.country}
                onChange={updateField("country")}
              />
              <TextField
                id="dest-city"
                label="City or area"
                required
                error={errors.city}
                placeholder="Maasai Mara"
                value={form.city}
                onChange={updateField("city")}
              />
              <TextField
                id="dest-region"
                label="Region"
                error={errors.region}
                placeholder="Narok County, East Africa"
                value={form.region}
                onChange={updateField("region")}
              />
              <TextField
                id="dest-category"
                label="Category"
                error={errors.category}
                hint="Groups the card under a filter pill, e.g. Great Migration."
                placeholder="Great Migration"
                value={form.category}
                onChange={updateField("category")}
              />
              <TextField
                id="dest-badge"
                label="Badge"
                error={errors.badge}
                hint="Short tag on the card image, e.g. Most Popular."
                placeholder="Most Popular"
                value={form.badge}
                onChange={updateField("badge")}
              />
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="w-full border-b border-slate-200 pb-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
              Card image
            </legend>
            <TextField
              id="dest-image"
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
                  alt="Preview of the destination image"
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, 640px"
                  className="object-cover"
                  onError={() => setPreviewFailed(true)}
                />
              </div>
            ) : hasValidImage && previewFailed ? (
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-amber-700">
                <ImageOff className="h-3.5 w-3.5" />
                This image couldn&apos;t be loaded. Check that the URL still
                works.
              </p>
            ) : null}
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="w-full border-b border-slate-200 pb-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
              Ratings &amp; pricing
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="dest-rating"
                label="Rating (0–10)"
                required
                error={errors.rating}
                type="number"
                inputMode="decimal"
                min="0"
                max="10"
                step="0.1"
                value={form.rating}
                onChange={updateField("rating")}
              />
              <TextField
                id="dest-rating-label"
                label="Rating label"
                error={errors.ratingLabel}
                placeholder="Exceptional"
                value={form.ratingLabel}
                onChange={updateField("ratingLabel")}
              />
              <TextField
                id="dest-reviews"
                label="Reviews count"
                required
                error={errors.reviewsCount}
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                value={form.reviewsCount}
                onChange={updateField("reviewsCount")}
              />
              <TextField
                id="dest-price"
                label="Starting price (USD / night)"
                required
                error={errors.startingPrice}
                type="number"
                inputMode="decimal"
                min="0"
                step="1"
                value={form.startingPrice}
                onChange={updateField("startingPrice")}
              />
              <TextField
                id="dest-lodges"
                label="Verified stays"
                required
                error={errors.verifiedLodges}
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                value={form.verifiedLodges}
                onChange={updateField("verifiedLodges")}
              />
              <TextField
                id="dest-season"
                label="Best season"
                error={errors.bestSeason}
                placeholder="Jul – Oct (Migration Peak)"
                value={form.bestSeason}
                onChange={updateField("bestSeason")}
              />
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="w-full border-b border-slate-200 pb-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
              Story
            </legend>
            <FormField
              id="dest-tagline"
              label="Tagline"
              error={errors.tagline}
              hint="One or two sentences shown on the card and quick peek."
            >
              <textarea
                id="dest-tagline"
                rows={2}
                value={form.tagline}
                onChange={updateField("tagline")}
                aria-invalid={errors.tagline ? true : undefined}
                aria-describedby={errors.tagline ? "dest-tagline-error" : undefined}
                className={adminTextareaClass(Boolean(errors.tagline))}
                placeholder="Home to the Great Migration and Africa's densest lion prides."
              />
            </FormField>
            <FormField
              id="dest-highlights"
              label="Highlights"
              error={errors.highlights}
              hint="One highlight per line. Up to 10 are saved; the first two show on the card."
            >
              <textarea
                id="dest-highlights"
                rows={4}
                value={form.highlights}
                onChange={updateField("highlights")}
                aria-invalid={errors.highlights ? true : undefined}
                aria-describedby={
                  errors.highlights ? "dest-highlights-error" : undefined
                }
                className={adminTextareaClass(Boolean(errors.highlights))}
                placeholder={"Great Wildebeest Migration\nHot Air Balloon Safari at Sunrise"}
              />
            </FormField>
          </fieldset>

          <VisibilitySwitch
            id="dest-active"
            checked={form.isActive}
            onCheckedChange={(checked) =>
              setForm((previous) => ({ ...previous, isActive: checked }))
            }
            label="Show on homepage"
            description="Hidden destinations stay saved but are removed from the carousel."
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
                  : "Add destination"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
