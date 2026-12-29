import { describe, expect, test } from "vitest";
import { generateHotelsDB } from "../../../lib/db/generateForDB/hotels/generateHotels";

describe("Generated hotel seed data Testing", () => {
  test("Testing generated hotel slugs are URL-safe and unique", async () => {
    const { hotel } = await generateHotelsDB();

    expect(hotel.length).toBeGreaterThan(0);

    const slugs = hotel.map((item) => item.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    for (const item of hotel) {
      expect(item.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(item.slug).not.toMatch(/[&'.%?#/\s]/);
    }
  });
});
