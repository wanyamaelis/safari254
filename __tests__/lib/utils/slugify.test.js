import { describe, expect, test } from "vitest";
import { slugify } from "../../../lib/utils";

describe("Slug generation Testing", () => {
  test("Testing slugify removes characters that are unsafe in URLs", () => {
    expect(slugify("White Mountain Lodge & Suites")).toBe(
      "white-mountain-lodge-suites",
    );
    expect(slugify("King's Cellar Hotel")).toBe("kings-cellar-hotel");
    expect(slugify("lat39.717941 lon-104.952133")).toBe(
      "lat39-717941-lon-104-952133",
    );
    expect(slugify("Café Réservé")).toBe("cafe-reserve");
    expect(slugify("  --Hello,   World!--  ")).toBe("hello-world");
  });

  test("Testing slugify only produces lowercase letters, numbers, and single hyphens", () => {
    const samples = [
      "Ocean Water Resort & Spa",
      "Lion's Den Inn",
      "Stay-Kay City Hotel",
      "Rock Bottom Resort & Campground",
      "Suite 100% View",
    ];

    for (const sample of samples) {
      expect(slugify(sample)).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  test("Testing slugify respects maxLength without leaving a trailing hyphen", () => {
    expect(slugify("alpha beta gamma", { maxLength: 12 })).toBe("alpha-beta");
    expect(slugify("short-slug", { maxLength: 64 })).toBe("short-slug");
  });

  test("Testing slugify returns an empty string for empty input", () => {
    expect(slugify("")).toBe("");
    expect(slugify(null)).toBe("");
    expect(slugify(undefined)).toBe("");
  });
});
