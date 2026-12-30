import { multiSegmentCombinedFareBreakDown } from "../../db/schema/flightItineraries";

export const CATALOG_SOURCE = "safari254";

export const CABIN_CLASSES = [
  "economy",
  "premium_economy",
  "business",
  "first",
];

const BOOKING_CLASS_CODE = {
  economy: "Y",
  premium_economy: "W",
  business: "J",
  first: "F",
};

const PASSENGER_TYPE_BY_KEY = {
  adult: "ADT",
  child: "CHD",
  infant: "INF",
};

const OFFER_ID_PATTERN =
  /^s254\.([a-f\d]{24})\.(economy|premium_economy|business|first)\.(\d)\.(\d)\.(\d)$/;

export function getBookingClassCode(cabinClass) {
  return BOOKING_CLASS_CODE[cabinClass] || "Y";
}

export function encodeOfferId({
  itineraryId,
  cabinClass,
  adults,
  children = 0,
  infants = 0,
}) {
  return `s254.${itineraryId}.${cabinClass}.${adults}.${children}.${infants}`;
}

export function decodeOfferId(offerId) {
  if (typeof offerId !== "string") return null;
  const match = OFFER_ID_PATTERN.exec(offerId);
  if (!match) return null;
  return {
    itineraryId: match[1],
    cabinClass: match[2],
    adults: Number(match[3]),
    children: Number(match[4]),
    infants: Number(match[5]),
  };
}

export function passengersToCounts(passengers = []) {
  const counts = { adults: 0, children: 0, infants: 0 };
  for (const passenger of passengers) {
    if (passenger.type === "ADT") counts.adults += passenger.count;
    if (passenger.type === "CHD") counts.children += passenger.count;
    if (passenger.type === "INF") counts.infants += passenger.count;
  }
  return counts;
}

export function countsToAppPassengerObj({ adults, children = 0, infants = 0 }) {
  return { adult: adults, child: children, infant: infants };
}

export function countPassengerTypes(passengers = []) {
  const counts = { ADT: 0, CHD: 0, INF: 0 };
  for (const passenger of passengers) {
    if (passenger.type in counts) counts[passenger.type] += 1;
  }
  return counts;
}

export function passengersMatchCounts(passengers, counts) {
  const byType = countPassengerTypes(passengers);
  return (
    byType.ADT === counts.adults &&
    byType.CHD === counts.children &&
    byType.INF === counts.infants
  );
}

export function seatCountRequired({ adults, children = 0 }) {
  return adults + children;
}

function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function decimalString(value) {
  return roundMoney(value).toFixed(2);
}

export function mapFareToPriceBreakdown(fareBreakdown, currency = "USD") {
  let baseFare = 0;
  let taxes = 0;
  let total = 0;
  const perPassenger = [];

  for (const [passengerKey, breakdown] of Object.entries(
    fareBreakdown?.fareBreakdowns || {},
  )) {
    const count = breakdown.count || 0;
    if (!count) continue;

    const type = PASSENGER_TYPE_BY_KEY[passengerKey];
    if (!type) continue;

    const grossTaxes = breakdown.tax + breakdown.serviceFee;
    const unitTotal = roundMoney(breakdown.total / count);
    const unitTaxes = roundMoney(grossTaxes / count);
    const unitBase = roundMoney(unitTotal - unitTaxes);

    baseFare += unitBase * count;
    taxes += unitTaxes * count;
    total += unitTotal * count;

    perPassenger.push({
      type,
      base_fare: unitBase,
      taxes: unitTaxes,
      total: unitTotal,
    });
  }

  return {
    base_fare: roundMoney(baseFare),
    taxes: roundMoney(taxes),
    total: roundMoney(total),
    currency,
    per_passenger: perPassenger,
  };
}

function toIsoString(value) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

function resolveAirportCode(airport) {
  if (!airport) return "";
  if (typeof airport === "string") return airport;
  return airport.iataCode || airport._id || "";
}

function resolveAirlineCode(airline) {
  if (!airline) return "";
  if (typeof airline === "string") return airline;
  return airline.iataCode || airline._id || "";
}

export function normalizeFlightNumber(flightNumber, carrier) {
  let value = String(flightNumber || "")
    .trim()
    .toUpperCase();
  const prefix = String(carrier || "")
    .trim()
    .toUpperCase();
  if (prefix && value.startsWith(prefix)) value = value.slice(prefix.length);
  value = value.replace(/-\d+$/, "");
  return value.replace(/[^A-Z0-9]/g, "");
}

function resolveSegmentCodes(segment, cabinClass) {
  const carrier = resolveAirlineCode(segment.airlineId);
  return {
    carrier,
    flight_number: normalizeFlightNumber(segment.flightNumber, carrier),
    origin: resolveAirportCode(segment.from?.airport),
    destination: resolveAirportCode(segment.to?.airport),
    departure_time: toIsoString(segment.from?.scheduledDeparture),
    arrival_time: toIsoString(segment.to?.scheduledArrival),
    duration_minutes: Math.round(segment.durationMinutes || 0),
    aircraft: segment.airplaneId?.model || undefined,
    booking_class: getBookingClassCode(cabinClass),
    cabin_class: cabinClass,
    stops: 0,
  };
}

export function mapItineraryToOffer({
  itinerary,
  cabinClass = "economy",
  counts,
  currency = "USD",
}) {
  const segments = (itinerary.segmentIds || []).map((segment) =>
    resolveSegmentCodes(segment, cabinClass),
  );
  const fareBreakdown = multiSegmentCombinedFareBreakDown(
    itinerary.segmentIds || [],
    countsToAppPassengerObj(counts),
    cabinClass,
  );
  const price = mapFareToPriceBreakdown(fareBreakdown, currency);
  const offerId = encodeOfferId({
    itineraryId: String(itinerary._id),
    cabinClass,
    adults: counts.adults,
    children: counts.children || 0,
    infants: counts.infants || 0,
  });

  return {
    offer_id: offerId,
    source: CATALOG_SOURCE,
    itinerary: {
      source_id: itinerary.flightCode,
      source: CATALOG_SOURCE,
      segments,
      total_duration_minutes: Math.round(
        itinerary.totalDurationMinutes ||
          segments.reduce((sum, segment) => sum + segment.duration_minutes, 0),
      ),
      connection_count: Math.max(0, segments.length - 1),
    },
    price,
    booking_classes: segments.map((segment) => segment.booking_class),
    instant_ticketing: true,
    expires_at: itinerary.expireAt
      ? new Date(itinerary.expireAt).toISOString()
      : undefined,
  };
}

export function getOfferSignature(offer) {
  return (offer?.itinerary?.segments || [])
    .map((segment) => {
      const carrier = String(segment.carrier || "").toUpperCase();
      const flightNumber = String(segment.flight_number || "").toUpperCase();
      const fullNumber = flightNumber.startsWith(carrier)
        ? flightNumber
        : `${carrier}${flightNumber}`;
      return `${fullNumber}:${segment.origin}-${segment.destination}@${String(segment.departure_time).slice(0, 10)}`;
    })
    .join("|");
}

function dateOnly(value) {
  return new Date(value).toISOString().slice(0, 10);
}

const SAFE_NAME = /^[A-Za-z][A-Za-z' -]*$/;

export function normalizePassenger(passenger) {
  return {
    firstName: String(passenger.firstName || "").trim(),
    lastName: String(passenger.lastName || "").trim(),
    type: passenger.type,
    ...(passenger.dateOfBirth && { dateOfBirth: passenger.dateOfBirth }),
    ...(passenger.gender && { gender: passenger.gender }),
    ...(passenger.nationality && { nationality: passenger.nationality }),
    ...(passenger.passportNumber && {
      passportNumber: passenger.passportNumber,
    }),
  };
}

export function buildPnrInput({
  offer,
  passengers,
  contact,
  holdExpiresAt,
  receivedFrom = "SAFARI254",
}) {
  const offeringSegments = offer.itinerary.segments;
  const seatsRequired = passengers.filter(
    (passenger) => passenger.type !== "INF",
  ).length;

  return {
    gds: "AMADEUS",
    passengers: passengers.map((passenger) => ({
      last_name: passenger.lastName.toUpperCase(),
      first_name: passenger.firstName.toUpperCase(),
      passenger_type: passenger.type,
      ...(passenger.dateOfBirth && {
        date_of_birth: passenger.dateOfBirth,
      }),
      ...(passenger.gender && { gender: passenger.gender }),
      ...(passenger.nationality && { nationality: passenger.nationality }),
    })),
    segments: offeringSegments.map((segment) => ({
      carrier: segment.carrier,
      flight_number: segment.flight_number,
      booking_class:
        segment.booking_class ||
        getBookingClassCode(segment.cabin_class || "economy"),
      departure_date: dateOnly(segment.departure_time),
      origin: segment.origin,
      destination: segment.destination,
      quantity: seatsRequired,
      status: "SS",
    })),
    contacts: [
      {
        phone: contact.phone,
        email: contact.email,
        type: "PASSENGER",
      },
    ],
    ticketing: { time_limit: dateOnly(holdExpiresAt), type: "TL" },
    received_from: receivedFrom,
  };
}

export function buildTicketInput({ order, passenger }) {
  const fallbackBookingClass = getBookingClassCode(order.cabinClass);
  const segments = (order.itinerary?.segments || []).map((segment) => {
    const bookingClass = segment.booking_class || fallbackBookingClass;
    return {
      carrier: segment.carrier,
      flight_number: String(segment.flight_number),
      origin: segment.origin,
      destination: segment.destination,
      departure_date: dateOnly(segment.departure_time),
      ...(segment.departure_time && {
        departure_time: new Date(segment.departure_time)
          .toISOString()
          .slice(11, 16),
      }),
      booking_class: bookingClass,
      fare_basis: `${bookingClass}OW`,
    };
  });

  const unitPrice =
    order.price.perPassenger.find(
      (entry) => entry.type === passenger.type,
    ) || order.price.perPassenger[0];

  const baseFare = unitPrice?.baseFare ?? order.price.baseFare;
  const taxAmount = unitPrice?.taxes ?? order.price.taxes;
  const totalAmount = unitPrice?.total ?? order.price.total;
  const first = segments[0] || {};
  const last = segments[segments.length - 1] || {};

  return {
    record_locator: order.pnrLocator,
    issuing_carrier: first.carrier || "XX",
    passenger_name: `${passenger.lastName.toUpperCase()}/${passenger.firstName.toUpperCase()}`,
    segments,
    base_fare: decimalString(baseFare),
    base_fare_currency: order.price.currency,
    taxes: [
      {
        code: "XT",
        amount: decimalString(taxAmount),
        currency: order.price.currency,
      },
    ],
    fare_calculation: `${first.origin || ""} ${last.destination || ""} ${decimalString(baseFare)} ${order.price.currency} END`,
    form_of_payment: {
      type: "INVOICE",
      amount: decimalString(totalAmount),
      currency: order.price.currency,
    },
  };
}

export function isPassengerNameValid(passenger) {
  return (
    SAFE_NAME.test(passenger.firstName) && SAFE_NAME.test(passenger.lastName)
  );
}

export function toOrderPrice(price) {
  return {
    baseFare: price.base_fare,
    taxes: price.taxes,
    total: price.total,
    currency: price.currency,
    perPassenger: (price.per_passenger || []).map((entry) => ({
      type: entry.type,
      baseFare: entry.base_fare,
      taxes: entry.taxes,
      total: entry.total,
    })),
  };
}
