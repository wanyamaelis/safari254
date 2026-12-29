import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { SAFARI_HOTELS } from "../../../data/safariHotels";
import { DEFAULT_SAFARI_DESTINATIONS } from "../../../data/homepage";
import { generateSafariHotelsDB } from "../../../lib/db/generateForDB/hotels/generateSafariHotels";
import { Hotel, HotelRoom } from "../../../lib/db/models";

const generated = generateSafariHotelsDB();

describe("Safari hotels seed data Testing", () => {
  test("Testing every safari stay matches a homepage destination", () => {
    const destinationKeys = new Set(
      DEFAULT_SAFARI_DESTINATIONS.map(
        (destination) =>
          `${destination.city.toLowerCase()}|${destination.country.toLowerCase()}`,
      ),
    );

    for (const { hotel } of generated) {
      const key = `${hotel.address.city.toLowerCase()}|${hotel.address.country.toLowerCase()}`;
      expect(
        destinationKeys.has(key),
        `${hotel.name} (${key}) has no matching homepage destination`,
      ).toBe(true);
    }

    const coveredDestinations = new Set(
      generated.map(
        ({ hotel }) =>
          `${hotel.address.city.toLowerCase()}|${hotel.address.country.toLowerCase()}`,
      ),
    );
    expect(coveredDestinations.size).toBe(DEFAULT_SAFARI_DESTINATIONS.length);
  });

  test("Testing safari stays have unique slugs and searchable names", () => {
    const slugs = generated.map(({ hotel }) => hotel.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    const destinationCities = new Set(
      DEFAULT_SAFARI_DESTINATIONS.map((destination) =>
        destination.city.toLowerCase(),
      ),
    );

    for (const { hotel } of generated) {
      expect(hotel.slug).toMatch(/^[a-z0-9-]+$/);
      expect(destinationCities.has(hotel.address.city.toLowerCase())).toBe(true);
    }
  });

  test("Testing safari rooms carry valid pricing and enough capacity for full search", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");

    for (const { hotel, rooms } of generateSafariHotelsDB(now)) {
      expect(hotel.totalRooms).toBe(rooms.length);
      expect(hotel.rooms).toHaveLength(rooms.length);
      expect(new Set(rooms.map((room) => String(room._id))).size).toBe(
        rooms.length,
      );

      const totalCapacity = rooms.reduce(
        (sum, room) => sum + room.sleepsCount,
        0,
      );
      // Hotel search allows up to 9 guests per booking.
      expect(totalCapacity).toBeGreaterThanOrEqual(9);

      for (const room of rooms) {
        expect(room.price.base).toBeGreaterThan(0);
        expect(room.price.tax).toBe(
          +(room.price.base * 0.1).toFixed(2),
        );
        expect(room.price.serviceFee).toBe(
          +(room.price.base * 0.02).toFixed(2),
        );
        expect(room.price.currency).toBe("USD");

        if (room.price.discount.amount > 0) {
          expect(room.price.discount.validUntil).toBeInstanceOf(Date);
        } else {
          expect(room.price.discount.validUntil).toBeNull();
        }

        expect(room.features.length).toBeGreaterThan(0);
        expect(room.amenities.length).toBeGreaterThan(0);
        expect(room.images.length).toBeGreaterThan(0);
      }
    }
  });

  test("Testing every image referenced by safari stays exists in public", () => {
    const missing = [];

    for (const definition of SAFARI_HOTELS) {
      const images = [
        ...definition.images,
        ...definition.roomTypes.flatMap((roomType) => roomType.images),
      ];

      for (const image of images) {
        const filePath = path.join(process.cwd(), "public", image);
        if (!fs.existsSync(filePath)) missing.push(image);
      }
    }

    expect(missing).toEqual([]);
  });

  test("Testing generated safari documents pass hotel and room schema validation", () => {
    for (const { hotel, rooms } of generated) {
      expect(new Hotel(hotel).validateSync()).toBeUndefined();
      for (const room of rooms) {
        expect(new HotelRoom(room).validateSync()).toBeUndefined();
      }
    }
  });
});
