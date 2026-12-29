import { z } from "zod";

export const HOMEPAGE_COLLECTIONS = ["destinations", "property-types"];

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const OBJECT_ID_PATTERN = /^[a-f0-9]{24}$/i;

export function slugify(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
    .replace(/-+$/g, "");
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function requiredText(max, label) {
  return z
    .string({
      required_error: `${label} is required`,
      invalid_type_error: `${label} must be text`,
    })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`);
}

function optionalText(max, label) {
  return z
    .string({ invalid_type_error: `${label} must be text` })
    .trim()
    .max(max, `${label} must be ${max} characters or fewer`);
}

function numberField({ label, min, max, integer = false }) {
  let numberSchema = z
    .number({
      required_error: `${label} is required`,
      invalid_type_error: `${label} must be a number`,
    })
    .finite(`${label} must be a number`)
    .min(min, `${label} must be at least ${min}`)
    .max(max, `${label} must be at most ${max}`);

  if (integer) {
    numberSchema = numberSchema.int(`${label} must be a whole number`);
  }

  return z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() !== "" ? Number(value) : value,
    numberSchema,
  );
}

const imageUrlField = requiredText(600, "Image URL").refine(
  isHttpUrl,
  "Enter a valid http(s) image URL",
);

const hrefField = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? "/hotels" : value,
  optionalText(300, "Link").refine(
    (value) =>
      (value.startsWith("/") && !value.startsWith("//")) || isHttpUrl(value),
    "Link must start with / or be a valid http(s) URL",
  ),
);

const highlightsField = z.preprocess(
  (value) => {
    if (typeof value === "string") {
      return value
        .split(/\r?\n|,/)
        .map((item) => item.trim())
        .filter(Boolean);
    }
    if (Array.isArray(value)) {
      return value
        .map((item) => (typeof item === "string" ? item.trim() : item))
        .filter((item) => item !== "");
    }
    return value;
  },
  z
    .array(
      z
        .string({ invalid_type_error: "Each highlight must be text" })
        .trim()
        .min(1, "Highlights can't be empty")
        .max(120, "Each highlight must be 120 characters or fewer"),
      { invalid_type_error: "Highlights must be a list" },
    )
    .max(10, "Add up to 10 highlights"),
);

const slugField = requiredText(64, "Slug")
  .min(3, "Slug must be at least 3 characters")
  .regex(
    SLUG_PATTERN,
    "Use lowercase letters, numbers, and single hyphens only",
  );

const destinationFields = {
  slug: slugField,
  name: requiredText(140, "Name"),
  city: requiredText(80, "City"),
  country: requiredText(80, "Country"),
  region: optionalText(120, "Region"),
  category: optionalText(60, "Category"),
  badge: optionalText(60, "Badge"),
  image: imageUrlField,
  rating: numberField({ label: "Rating", min: 0, max: 10 }),
  ratingLabel: optionalText(40, "Rating label"),
  reviewsCount: numberField({
    label: "Reviews count",
    min: 0,
    max: 10_000_000,
    integer: true,
  }),
  startingPrice: numberField({ label: "Starting price", min: 0, max: 1_000_000 }),
  bestSeason: optionalText(120, "Best season"),
  tagline: optionalText(300, "Tagline"),
  highlights: highlightsField,
  verifiedLodges: numberField({
    label: "Verified lodges",
    min: 0,
    max: 10_000_000,
    integer: true,
  }),
  isActive: z.boolean({
    invalid_type_error: "Visibility must be true or false",
  }),
};

const blankSlugToUndefined = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  slugField.optional(),
);

export const destinationCreateSchema = z.object({
  ...destinationFields,
  slug: blankSlugToUndefined,
  region: destinationFields.region.optional().default(""),
  category: destinationFields.category.optional().default(""),
  badge: destinationFields.badge.optional().default(""),
  ratingLabel: destinationFields.ratingLabel.optional().default(""),
  bestSeason: destinationFields.bestSeason.optional().default(""),
  tagline: destinationFields.tagline.optional().default(""),
  highlights: destinationFields.highlights.optional().default([]),
  isActive: destinationFields.isActive.optional().default(true),
});

export const destinationUpdateSchema = z
  .object(destinationFields)
  .partial();

const propertyTypeFields = {
  name: requiredText(100, "Name"),
  count: optionalText(60, "Count label"),
  image: imageUrlField,
  href: hrefField,
  isActive: z.boolean({
    invalid_type_error: "Visibility must be true or false",
  }),
};

export const propertyTypeCreateSchema = z.object({
  ...propertyTypeFields,
  count: propertyTypeFields.count.optional().default(""),
  href: propertyTypeFields.href.optional().default("/hotels"),
  isActive: propertyTypeFields.isActive.optional().default(true),
});

export const propertyTypeUpdateSchema = z
  .object(propertyTypeFields)
  .partial();

function pickDefined(data) {
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined),
  );
}

export function formatZodErrors(error) {
  const errors = {};
  for (const issue of error.issues || []) {
    const key = issue.path?.[0] ?? "form";
    if (!errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}

export function validateHomepagePayload(collection, payload, { partial = false } = {}) {
  if (!HOMEPAGE_COLLECTIONS.includes(collection)) {
    return {
      success: false,
      status: 404,
      message: "Unknown homepage collection.",
      errors: {},
    };
  }

  if (payload === null || typeof payload !== "object" || Array.isArray(payload)) {
    return {
      success: false,
      status: 400,
      message: "Request body must be a JSON object.",
      errors: {},
    };
  }

  const schema =
    collection === "destinations"
      ? partial
        ? destinationUpdateSchema
        : destinationCreateSchema
      : partial
        ? propertyTypeUpdateSchema
        : propertyTypeCreateSchema;

  const result = schema.safeParse(payload);
  if (!result.success) {
    return {
      success: false,
      status: 400,
      message: "Please fix the highlighted fields.",
      errors: formatZodErrors(result.error),
    };
  }

  const data = pickDefined(result.data);

  if (partial && Object.keys(data).length === 0) {
    return {
      success: false,
      status: 400,
      message: "No changes to save.",
      errors: {},
    };
  }

  if (!partial && collection === "destinations" && !data.slug) {
    const generated = slugify(data.name);
    if (!SLUG_PATTERN.test(generated) || generated.length < 3) {
      return {
        success: false,
        status: 400,
        message: "Please fix the highlighted fields.",
        errors: {
          slug: "Couldn't build a slug from this name. Enter one manually.",
        },
      };
    }
    data.slug = generated;
  }

  return { success: true, data };
}

export function validateReorderPayload(payload) {
  const ids = payload?.ids;

  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 200) {
    return {
      success: false,
      status: 400,
      message: "Provide the item ids in their new order.",
    };
  }

  if (!ids.every((id) => typeof id === "string" && OBJECT_ID_PATTERN.test(id))) {
    return {
      success: false,
      status: 400,
      message: "One or more item ids are invalid.",
    };
  }

  if (new Set(ids).size !== ids.length) {
    return {
      success: false,
      status: 400,
      message: "Item ids must be unique.",
    };
  }

  return { success: true, ids };
}
