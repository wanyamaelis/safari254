import "server-only";
import { FlightItinerary, FlightSeat } from "../../db/models";
import { connectToDB } from "../../db/utilsDB";
import {
  CATALOG_SOURCE,
  decodeOfferId,
  mapItineraryToOffer,
  passengersToCounts,
  seatCountRequired,
} from "./mapping";

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MAX_CANDIDATES = 50;

export function utcDayWindow(dateString) {
  const match = ISO_DATE.exec(String(dateString || ""));
  if (!match) return null;
  const start = new Date(`${match[0]}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000 - 1);
  return { start, end };
}

async function countFreeSeats(segmentId, cabinClass) {
  return FlightSeat.countDocuments({
    segmentId: String(segmentId),
    class: cabinClass,
    $or: [
      { "reservation.type": null },
      { "reservation.type": { $exists: false } },
      {
        $and: [
          { "reservation.type": "temporary" },
          { "reservation.expiresAt": { $lt: new Date() } },
        ],
      },
    ],
  });
}

async function hasEnoughSeats(itinerary, cabinClass, requiredSeats) {
  for (const segment of itinerary.segmentIds || []) {
    const freeSeats = await countFreeSeats(segment._id, cabinClass);
    if (freeSeats < requiredSeats) return false;
  }
  return true;
}

async function loadItineraryForOffer(offerId) {
  const decoded = decodeOfferId(offerId);
  if (!decoded) return null;

  const itinerary = await FlightItinerary.findById(decoded.itineraryId).exec();
  if (!itinerary) return null;
  if (itinerary.status !== "scheduled") return null;
  if (new Date(itinerary.expireAt).getTime() < Date.now()) return null;

  const counts = {
    adults: decoded.adults,
    children: decoded.children,
    infants: decoded.infants,
  };
  const seatsOk = await hasEnoughSeats(
    itinerary,
    decoded.cabinClass,
    seatCountRequired(counts),
  );
  if (!seatsOk) return null;

  return mapItineraryToOffer({
    itinerary,
    cabinClass: decoded.cabinClass,
    counts,
  });
}

export function createCatalogAdapter() {
  return {
    name: CATALOG_SOURCE,

    async isAvailable() {
      return true;
    },

    async search(request) {
      const leg = request?.segments?.[0];
      const window = utcDayWindow(leg?.departure_date);
      if (!leg?.origin || !leg?.destination || !window) {
        return { offers: [], truncated: false };
      }

      await connectToDB();

      const counts = passengersToCounts(request.passengers || []);
      if (!counts.adults) counts.adults = 1;
      const cabinClass = request.cabin_class || "economy";
      const currency = request.currency || "USD";
      const requiredSeats = seatCountRequired(counts);

      let itineraries = [];
      try {
        itineraries = await FlightItinerary.find({
          departureAirportId: leg.origin,
          arrivalAirportId: leg.destination,
          date: { $gte: window.start, $lte: window.end },
          status: "scheduled",
          expireAt: { $gte: new Date() },
        })
          .sort({ date: 1 })
          .limit(MAX_CANDIDATES)
          .exec();
      } catch (error) {
        console.log("[otaip] catalog search failed", error.message);
        return { offers: [], truncated: false };
      }

      const offers = [];
      for (const itinerary of itineraries) {
        const segmentCount = (itinerary.segmentIds || []).length;
        if (segmentCount === 0) continue;
        if (request.direct_only && segmentCount > 1) continue;
        if (
          request.max_connections !== undefined &&
          segmentCount - 1 > request.max_connections
        ) {
          continue;
        }
        if (!(await hasEnoughSeats(itinerary, cabinClass, requiredSeats))) {
          continue;
        }

        const offer = mapItineraryToOffer({
          itinerary,
          cabinClass,
          counts,
          currency,
        });
        if (offer.price.total <= 0) continue;
        offers.push(offer);
      }

      return {
        offers,
        truncated: itineraries.length === MAX_CANDIDATES,
        metadata: { source: CATALOG_SOURCE },
      };
    },

    async price(request) {
      await connectToDB();
      const offer = await loadItineraryForOffer(request?.offer_id).catch(
        (error) => {
          console.log("[otaip] catalog price failed", error.message);
          return null;
        },
      );

      if (!offer) {
        return {
          price: {
            base_fare: 0,
            taxes: 0,
            total: 0,
            currency: request?.currency || "USD",
          },
          available: false,
        };
      }

      return {
        price: offer.price,
        available: true,
        expires_at: offer.expires_at,
        metadata: { itinerary: offer.itinerary },
      };
    },

    async getOffer(offerId) {
      await connectToDB();
      return loadItineraryForOffer(offerId).catch((error) => {
        console.log("[otaip] catalog getOffer failed", error.message);
        return null;
      });
    },
  };
}
