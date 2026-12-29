import { addYears } from "date-fns";
import { ObjectId } from "mongodb";
import {
  ROOM_AMENITIES,
  SAFARI_HOTELS,
  SAFARI_POLICIES,
} from "../../../../data/safariHotels";

const TAX_RATE = 0.1;
const SERVICE_FEE_RATE = 0.02;
const DISCOUNT_VALIDITY_YEARS = 10;

export function buildSafariRoomPrice(roomType, now = new Date()) {
  const base = roomType.basePrice;
  const discount = roomType.discount || 0;

  return {
    base,
    tax: +(base * TAX_RATE).toFixed(2),
    discount: {
      amount: discount,
      type: "percentage",
      validUntil: discount > 0 ? addYears(now, DISCOUNT_VALIDITY_YEARS) : null,
    },
    serviceFee: +(base * SERVICE_FEE_RATE).toFixed(2),
    currency: "USD",
  };
}

/**
 * Builds MongoDB-ready hotel and room documents for the safari stays that
 * back the homepage destinations. Returns `[{ hotel, rooms }]`.
 */
export function generateSafariHotelsDB(now = new Date()) {
  return SAFARI_HOTELS.map((definition) => {
    const hotelId = new ObjectId();
    const rooms = [];

    for (const roomType of definition.roomTypes) {
      for (let index = 0; index < roomType.count; index += 1) {
        rooms.push({
          _id: new ObjectId(),
          hotelId,
          description: roomType.description,
          roomType: roomType.roomType,
          bedOptions: roomType.bedOptions,
          totalBeds: roomType.totalBeds,
          sleepsCount: roomType.sleepsCount,
          maxAdults: roomType.maxAdults,
          maxChildren: roomType.maxChildren,
          extraBedAllowed: roomType.extraBedAllowed ?? false,
          smokingAllowed: false,
          floor: 1,
          roomNumber: String(rooms.length + 1),
          price: buildSafariRoomPrice(roomType, now),
          features: roomType.features,
          amenities: roomType.amenities || ROOM_AMENITIES,
          images: roomType.images,
          tags: roomType.features,
        });
      }
    }

    const hotel = {
      _id: hotelId,
      slug: definition.slug,
      name: definition.name,
      description: definition.description,
      category: definition.category,
      totalRooms: rooms.length,
      rooms: rooms.map((room) => room._id),
      coordinates: definition.coordinates,
      status: "Opened",
      isDeleted: false,
      parkingIncluded: true,
      lastRenovationDate: definition.lastRenovationDate
        ? new Date(definition.lastRenovationDate)
        : null,
      query: `${definition.name}, ${definition.address.city}, ${definition.address.country}`,
      address: definition.address,
      images: definition.images,
      amenities: definition.amenities,
      features: definition.features,
      tags: definition.features,
      policies: SAFARI_POLICIES,
    };

    return { hotel, rooms };
  });
}
