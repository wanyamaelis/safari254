import "server-only";
import { randomInt } from "node:crypto";
import mongoose from "mongoose";
import { FlightOrder } from "../../db/models";
import { connectToDB } from "../../db/utilsDB";
import {
  buildPnr,
  issueTicket,
  priceFlightOffer,
  searchFlightOffers,
} from "./agents";
import {
  buildPnrInput,
  buildTicketInput,
  countPassengerTypes,
  getOfferSignature,
  isPassengerNameValid,
  normalizePassenger,
  passengersMatchCounts,
  toOrderPrice,
} from "./mapping";

const PNR_LOCATOR_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const HOLD_DURATION_MS = 24 * 60 * 60 * 1000;
const STALE_ISSUING_MS = 2 * 60 * 1000;

export class LiveFlightError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "LiveFlightError";
    this.status = status;
  }
}

function buildOtaipPassengers({ adults, children, infants }) {
  return [
    { type: "ADT", count: adults },
    { type: "CHD", count: children },
    { type: "INF", count: infants },
  ].filter((passenger) => passenger.count > 0);
}

export async function searchLiveFlights(searchParams) {
  const {
    origin,
    destination,
    departureDate,
    adults,
    children = 0,
    infants = 0,
    cabinClass = "economy",
    currency = "USD",
    directOnly = false,
  } = searchParams;

  const result = await searchFlightOffers({
    origin,
    destination,
    departure_date: departureDate,
    passengers: buildOtaipPassengers({ adults, children, infants }),
    cabin_class: cabinClass,
    currency,
    direct_only: directOnly ? true : undefined,
    sort_by: "price",
    sort_order: "asc",
    max_results: 25,
  });

  return {
    offers: result.data.offers,
    sourceStatus: result.data.source_status,
    truncated: result.data.truncated,
    warnings: result.warnings || [],
  };
}

async function findPricedOffer({
  searchParams,
  offerId,
  source,
  itinerarySignature,
}) {
  const searchResult = await searchLiveFlights(searchParams);
  const offers = searchResult.offers;

  const offer =
    offers.find(
      (candidate) =>
        candidate.offer_id === offerId &&
        (!source || candidate.source === source),
    ) ||
    (itinerarySignature
      ? offers.find(
          (candidate) =>
            (!source || candidate.source === source) &&
            getOfferSignature(candidate) === itinerarySignature,
        )
      : null);

  if (!offer) return null;

  const priceResult = await priceFlightOffer({
    offer_id: offer.offer_id,
    source: offer.source,
    passengers: buildOtaipPassengers({
      adults: searchParams.adults,
      children: searchParams.children || 0,
      infants: searchParams.infants || 0,
    }),
    currency: offer.price.currency,
  });

  if (!priceResult?.available) return null;

  return {
    ...offer,
    price: priceResult.price,
    expires_at: priceResult.expires_at || offer.expires_at,
  };
}

export async function priceLiveOffer({
  offerId,
  source,
  searchParams,
  itinerarySignature,
  currency,
}) {
  const directPrice = await priceFlightOffer({
    offer_id: offerId,
    source,
    passengers: searchParams
      ? buildOtaipPassengers({
          adults: searchParams.adults,
          children: searchParams.children || 0,
          infants: searchParams.infants || 0,
        })
      : undefined,
    currency: currency || searchParams?.currency,
  });

  if (directPrice?.available) {
    return {
      available: true,
      price: directPrice.price,
      expiresAt: directPrice.expires_at || null,
    };
  }

  // Adapters that cannot price by offer id (e.g. live Duffel offers whose ids
  // are refreshed per search) are re-quoted through a fresh availability search.
  if (searchParams) {
    const offer = await findPricedOffer({
      searchParams,
      offerId,
      source,
      itinerarySignature,
    });
    if (offer) {
      return {
        available: true,
        price: offer.price,
        expiresAt: offer.expires_at || null,
      };
    }
  }

  return { available: false, price: null, expiresAt: null };
}

function generatePnrLocator() {
  let locator = "";
  for (let i = 0; i < 6; i += 1) {
    locator += PNR_LOCATOR_ALPHABET[randomInt(PNR_LOCATOR_ALPHABET.length)];
  }
  return locator;
}

async function createUniquePnrLocator() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const locator = generatePnrLocator();
    const exists = await FlightOrder.exists({ pnrLocator: locator });
    if (!exists) return locator;
  }
  throw new LiveFlightError(
    "Could not allocate a reservation reference, please try again",
    503,
  );
}

function holdExpiryFor(offer) {
  const departureTime = new Date(
    offer.itinerary?.segments?.[0]?.departure_time,
  ).getTime();
  const latestHold = departureTime - 60 * 60 * 1000;
  const holdExpiresAt = new Date(
    Math.min(Date.now() + HOLD_DURATION_MS, latestHold),
  );
  if (holdExpiresAt.getTime() <= Date.now()) {
    throw new LiveFlightError(
      "This flight departs too soon to hold a reservation",
      409,
    );
  }
  return holdExpiresAt;
}

export function sanitizeOrder(order) {
  const plain =
    typeof order?.toObject === "function" ? order.toObject() : order;
  return {
    id: String(plain._id),
    status: plain.status,
    source: plain.source,
    offerId: plain.offerId,
    pnrLocator: plain.pnrLocator,
    cabinClass: plain.cabinClass,
    flightCode: plain.flightCode,
    departureDate: plain.departureDate,
    itinerary: plain.itinerary,
    passengers: plain.passengers,
    contact: plain.contact,
    price: plain.price,
    holdExpiresAt: plain.holdExpiresAt,
    pnrCommands: (plain.pnrCommands || []).map((entry) => ({
      command: entry.command,
      description: entry.description,
      elementType: entry.elementType,
    })),
    tickets: plain.tickets || [],
    ticketNumbers: plain.ticketNumbers || [],
    issuedAt: plain.issuedAt || null,
    createdAt: plain.createdAt,
  };
}

export async function reserveLiveFlight({
  userId,
  searchParams,
  offerId,
  source,
  itinerarySignature,
  passengers,
  contact,
}) {
  if (!mongoose.isValidObjectId(userId)) {
    throw new LiveFlightError("Invalid user", 401);
  }
  if (!Array.isArray(passengers) || passengers.length === 0) {
    throw new LiveFlightError("At least one passenger is required", 400);
  }

  const normalizedPassengers = passengers.map(normalizePassenger);
  if (!normalizedPassengers.every(isPassengerNameValid)) {
    throw new LiveFlightError(
      "Passenger names may only contain letters, spaces, hyphens and apostrophes",
      400,
    );
  }

  const counts = {
    adults: searchParams.adults,
    children: searchParams.children || 0,
    infants: searchParams.infants || 0,
  };
  if (!passengersMatchCounts(normalizedPassengers, counts)) {
    throw new LiveFlightError(
      "Passenger details do not match the number of travellers searched",
      400,
    );
  }

  await connectToDB();

  const offer = await findPricedOffer({
    searchParams,
    offerId,
    source,
    itinerarySignature,
  });
  if (!offer) {
    throw new LiveFlightError(
      "This fare is no longer available. Please search again.",
      409,
    );
  }

  const holdExpiresAt = holdExpiryFor(offer);
  const pnrLocator = await createUniquePnrLocator();
  const pnrInput = buildPnrInput({
    offer,
    passengers: normalizedPassengers,
    contact,
    holdExpiresAt,
  });
  const pnrResult = await buildPnr(pnrInput);
  const pnrCommands = pnrResult.data.commands.map((entry) => ({
    command: entry.command,
    description: entry.description,
    elementType: entry.element_type,
  }));

  const order = await FlightOrder.create({
    userId: new mongoose.Types.ObjectId(userId),
    source: offer.source,
    offerId: offer.offer_id,
    cabinClass: searchParams.cabinClass || "economy",
    flightCode:
      offer.itinerary?.source_id ||
      offer.itinerary?.segments?.[0]?.flight_number ||
      "FLIGHT",
    departureDate: new Date(offer.itinerary.segments[0].departure_time),
    itinerary: offer.itinerary,
    passengers: normalizedPassengers,
    contact,
    pnrLocator,
    pnrCommands,
    price: toOrderPrice(offer.price),
    status: "reserved",
    holdExpiresAt,
  });

  return sanitizeOrder(order);
}

async function revertClaim(orderId, userId) {
  await FlightOrder.updateOne(
    { _id: orderId, userId, status: "issuing" },
    { $set: { status: "reserved" } },
  ).catch(() => {});
}

export async function issueLiveTicket({ userId, orderId }) {
  if (!mongoose.isValidObjectId(userId)) {
    throw new LiveFlightError("Invalid user", 401);
  }
  if (!mongoose.isValidObjectId(orderId)) {
    throw new LiveFlightError("Invalid reservation id", 400);
  }

  await connectToDB();

  const userObjectId = new mongoose.Types.ObjectId(userId);
  const order = await FlightOrder.findOne({
    _id: orderId,
    userId: userObjectId,
  }).exec();
  if (!order) {
    throw new LiveFlightError("Reservation not found", 404);
  }
  if (order.status === "ticketed") return sanitizeOrder(order);
  if (order.status === "cancelled" || order.status === "expired") {
    throw new LiveFlightError(
      "This reservation can no longer be ticketed. Please reserve again.",
      409,
    );
  }
  if (order.status === "issuing") {
    const updatedAt = order.updatedAt?.getTime?.() || 0;
    if (Date.now() - updatedAt < STALE_ISSUING_MS) {
      throw new LiveFlightError("Ticket issuance is already in progress", 409);
    }
    await FlightOrder.updateOne(
      { _id: order._id, userId: userObjectId, status: "issuing" },
      { $set: { status: "reserved" } },
    );
  }

  if (
    order.status === "reserved" &&
    order.holdExpiresAt.getTime() < Date.now()
  ) {
    await FlightOrder.updateOne(
      { _id: order._id, userId: userObjectId, status: "reserved" },
      { $set: { status: "expired" } },
    );
    throw new LiveFlightError(
      "This reservation hold has expired. Please reserve the fare again.",
      409,
    );
  }

  const claimed = await FlightOrder.findOneAndUpdate(
    { _id: order._id, userId: userObjectId, status: "reserved" },
    { $set: { status: "issuing" } },
    { new: true },
  ).exec();
  if (!claimed) {
    const latest = await FlightOrder.findOne({
      _id: order._id,
      userId: userObjectId,
    }).exec();
    if (latest?.status === "ticketed") return sanitizeOrder(latest);
    throw new LiveFlightError("Ticket issuance is already in progress", 409);
  }

  try {
    const passengerCounts = countPassengerTypes(claimed.passengers);
    const refreshed = await priceFlightOffer({
      offer_id: claimed.offerId,
      source: claimed.source,
      passengers: buildOtaipPassengers({
        adults: passengerCounts.ADT,
        children: passengerCounts.CHD,
        infants: passengerCounts.INF,
      }),
      currency: claimed.price.currency,
    });

    if (refreshed && refreshed.available === false) {
      await revertClaim(claimed._id, userObjectId);
      throw new LiveFlightError(
        "This fare is no longer available for ticketing. Please reserve again.",
        409,
      );
    }
    if (
      refreshed?.available &&
      Math.abs(refreshed.price.total - claimed.price.total) > 0.01
    ) {
      await revertClaim(claimed._id, userObjectId);
      throw new LiveFlightError(
        `The fare has changed to ${refreshed.price.currency} ${refreshed.price.total}. Please reserve again to lock the new price.`,
        409,
      );
    }

    const issuedBatches = [];
    for (const passenger of claimed.passengers) {
      const input = buildTicketInput({
        order: sanitizeOrder(claimed),
        passenger,
      });
      const result = await issueTicket(input);
      issuedBatches.push(...result.data.tickets);
    }

    const ticketNumbers = issuedBatches.map((ticket) => ticket.ticket_number);
    const updated = await FlightOrder.findOneAndUpdate(
      { _id: claimed._id, userId: userObjectId, status: "issuing" },
      {
        $set: {
          status: "ticketed",
          tickets: issuedBatches,
          ticketNumbers,
          issuedAt: new Date(),
        },
      },
      { new: true },
    ).exec();

    if (!updated) {
      throw new LiveFlightError(
        "Ticket issuance completed but the reservation could not be updated. Please contact support.",
        500,
      );
    }
    return sanitizeOrder(updated);
  } catch (error) {
    if (error instanceof LiveFlightError) throw error;
    await revertClaim(claimed._id, userObjectId);
    console.log("[otaip] ticket issuance failed", error);
    throw new LiveFlightError(
      "Unable to issue the ticket right now. Please try again.",
      502,
    );
  }
}

export async function listLiveFlightOrders(userId) {
  if (!mongoose.isValidObjectId(userId)) {
    throw new LiveFlightError("Invalid user", 401);
  }
  await connectToDB();
  const orders = await FlightOrder.find({
    userId: new mongoose.Types.ObjectId(userId),
  })
    .sort({ createdAt: -1 })
    .limit(20)
    .exec();
  return orders.map(sanitizeOrder);
}
