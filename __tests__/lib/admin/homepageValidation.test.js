import { describe, expect, test } from "vitest";
import {
  slugify,
  validateHomepagePayload,
  validateReorderPayload,
} from "../../../lib/admin/homepageValidation";

const validDestination = {
  name: "  Ngorongoro Conservation Area ",
  city: "Ngorongoro",
  country: "Tanzania",
  region: "Arusha Region",
  category: "Big Five",
  badge: "World Wonder",
  image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200",
  rating: "9.7",
  ratingLabel: "Exceptional",
  reviewsCount: "512",
  startingPrice: "360",
  bestSeason: "Year-Round Wildlife Viewing",
  tagline: "Descend into an ancient volcanic caldera.",
  highlights: "Intact volcanic caldera floor\nBlack rhinos\n\n",
  verifiedLodges: "31",
  isActive: true,
};

describe("Homepage admin validation Testing", () => {
  test("Testing slugify builds a URL-safe slug from a destination name", () => {
    expect(slugify("Ngorongoro Crater — Tanzania!")).toBe(
      "ngorongoro-crater-tanzania",
    );
    expect(slugify("  Serengeti & Mara  ")).toBe("serengeti-mara");
    expect(slugify("Café Réservé")).toBe("cafe-reserve");
  });

  test("Testing destination creation applies defaults, coerces numbers, and drops unknown fields", () => {
    const result = validateHomepagePayload("destinations", {
      ...validDestination,
      order: 99,
      isActive: undefined,
      _id: "64b7f9c2a1b2c3d4e5f6a7b8",
      role: "admin",
    });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      slug: "ngorongoro-conservation-area",
      name: "Ngorongoro Conservation Area",
      rating: 9.7,
      reviewsCount: 512,
      startingPrice: 360,
      verifiedLodges: 31,
      highlights: ["Intact volcanic caldera floor", "Black rhinos"],
      isActive: true,
    });
    expect(result.data).not.toHaveProperty("order");
    expect(result.data).not.toHaveProperty("_id");
    expect(result.data).not.toHaveProperty("role");
  });

  test("Testing destination creation keeps an explicitly provided valid slug", () => {
    const result = validateHomepagePayload("destinations", {
      ...validDestination,
      slug: "ngorongoro-crater",
    });

    expect(result.success).toBe(true);
    expect(result.data.slug).toBe("ngorongoro-crater");
  });

  test("Testing destination creation rejects invalid fields with field errors", () => {
    const result = validateHomepagePayload("destinations", {
      ...validDestination,
      name: "   ",
      country: 42,
      image: "javascript:alert(1)",
      rating: 12,
      reviewsCount: 1.5,
      startingPrice: -5,
      highlights: Array.from({ length: 11 }, (_, index) => `Highlight ${index}`),
    });

    expect(result.success).toBe(false);
    expect(result.status).toBe(400);
    expect(result.errors).toMatchObject({
      name: expect.any(String),
      country: expect.any(String),
      image: expect.any(String),
      rating: expect.any(String),
      reviewsCount: expect.any(String),
      startingPrice: expect.any(String),
      highlights: expect.any(String),
    });
  });

  test("Testing destination update accepts a single visibility change", () => {
    const result = validateHomepagePayload(
      "destinations",
      { isActive: false },
      { partial: true },
    );

    expect(result).toEqual({ success: true, data: { isActive: false } });
  });

  test("Testing destination update rejects empty payloads and malformed slugs", () => {
    expect(validateHomepagePayload("destinations", {}, { partial: true })).toMatchObject({
      success: false,
      status: 400,
    });

    const badSlug = validateHomepagePayload(
      "destinations",
      { slug: "Not A Slug!" },
      { partial: true },
    );
    expect(badSlug.success).toBe(false);
    expect(badSlug.errors.slug).toEqual(expect.any(String));
  });

  test("Testing property type creation defaults the link and rejects unsafe links", () => {
    const created = validateHomepagePayload("property-types", {
      name: "Tented Wilderness Camps",
      image: "https://images.unsplash.com/photo-1516426122078-c23e76319801",
      href: "",
    });

    expect(created.success).toBe(true);
    expect(created.data).toEqual({
      name: "Tented Wilderness Camps",
      count: "",
      image: "https://images.unsplash.com/photo-1516426122078-c23e76319801",
      href: "/hotels",
      isActive: true,
    });

    for (const href of ["javascript:alert(1)", "//evil.example/phish", "ftp://files.example"]) {
      const rejected = validateHomepagePayload("property-types", {
        name: "Unsafe",
        image: "https://images.unsplash.com/photo-1516426122078-c23e76319801",
        href,
      });
      expect(rejected.success).toBe(false);
      expect(rejected.errors.href).toEqual(expect.any(String));
    }
  });

  test("Testing property type creation rejects non-object payloads and unknown collections", () => {
    expect(validateHomepagePayload("property-types", null)).toMatchObject({
      success: false,
      status: 400,
    });
    expect(validateHomepagePayload("property-types", [])).toMatchObject({
      success: false,
      status: 400,
    });
    expect(validateHomepagePayload("users", { name: "Hack" })).toMatchObject({
      success: false,
      status: 404,
    });
  });

  test("Testing reorder payload validation requires unique valid ids", () => {
    const id = "64b7f9c2a1b2c3d4e5f6a7b8";
    const otherId = "64b7f9c2a1b2c3d4e5f6a7b9";

    expect(validateReorderPayload({ ids: [id, otherId] })).toEqual({
      success: true,
      ids: [id, otherId],
    });
    expect(validateReorderPayload({ ids: [] }).success).toBe(false);
    expect(validateReorderPayload({ ids: [id, id] }).success).toBe(false);
    expect(validateReorderPayload({ ids: ["not-an-id"] }).success).toBe(false);
    expect(validateReorderPayload(null).success).toBe(false);
  });
});
