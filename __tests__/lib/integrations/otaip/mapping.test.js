import { describe, expect, test } from "vitest";
import {
  buildPnrInput,
  buildTicketInput,
  countPassengerTypes,
  countsToAppPassengerObj,
  decodeOfferId,
  encodeOfferId,
  getOfferSignature,
  mapFareToPriceBreakdown,
  mapItineraryToOffer,
  normalizeFlightNumber,
  passengersMatchCounts,
  passengersToCounts,
  seatCountRequired,
  toOrderPrice,
} from "../../../../lib/integrations/otaip/mapping";

function buildFareDetails() {
  const price = (base) => ({
    economy: { adult: base, child: base * 0.8, infant: base * 0.1 },
    premium_economy: { adult: base * 1.5, child: base * 1.2, infant: base * 0.15 },
    business: { adult: base * 2.5, child: base * 2, infant: base * 0.25 },
    first: { adult: base * 3, child: base * 2.5, infant: base * 0.3 },
  });
  const byType = (amount) => ({
    adult: { type: "percentage", amount },
    child: { type: "percentage", amount },
    infant: { type: "percentage", amount },
  });
  return {
    airlineCode: "EK",
    departureAirportCode: "DXB",
    arrivalAirportCode: "LHR",
    distance: { lengthIn: "mi", value: 3400 },
    basePrice: price(500),
    discount: byType(0),
    serviceFee: byType(2),
    taxes: byType(10),
  };
}

function buildSegment(overrides = {}) {
  return {
    _id: "6b305ca4a3e41ce5334c1b62",
    flightNumber: "EK0007",
    airlineId: { _id: "EK", iataCode: "EK", name: "Emirates" },
    airplaneId: { model: "Boeing 777" },
    from: {
      airport: { _id: "DXB", iataCode: "DXB" },
      scheduledDeparture: "2027-01-05T12:00:00.000Z",
    },
    to: {
      airport: { _id: "LHR", iataCode: "LHR" },
      scheduledArrival: "2027-01-05T20:00:00.000Z",
    },
    durationMinutes: 480,
    fareDetails: buildFareDetails(),
    ...overrides,
  };
}

function buildItinerary() {
  return {
    _id: "6754d0d3f9a1b2c3d4e5f601",
    flightCode: "EK0007",
    segmentIds: [buildSegment()],
    totalDurationMinutes: 480,
    expireAt: new Date("2027-01-05T11:30:00.000Z"),
  };
}

describe("Testing OTAIP offer id encoding", () => {
  test("Testing encodeOfferId and decodeOfferId round trip", () => {
    const offerId = encodeOfferId({
      itineraryId: "6754d0d3f9a1b2c3d4e5f601",
      cabinClass: "business",
      adults: 2,
      children: 1,
      infants: 0,
    });
    expect(decodeOfferId(offerId)).toEqual({
      itineraryId: "6754d0d3f9a1b2c3d4e5f601",
      cabinClass: "business",
      adults: 2,
      children: 1,
      infants: 0,
    });
  });

  test("Testing decodeOfferId rejects malformed ids", () => {
    expect(decodeOfferId("not-an-offer")).toBeNull();
    expect(decodeOfferId("duffel-offer-123")).toBeNull();
    expect(
      decodeOfferId("s254.6754d0d3f9a1b2c3d4e5f601.space.1.0.0"),
    ).toBeNull();
  });
});

describe("Testing OTAIP passenger count helpers", () => {
  test("Testing OTAIP passengers convert to app counts", () => {
    const counts = passengersToCounts([
      { type: "ADT", count: 2 },
      { type: "CHD", count: 1 },
      { type: "INF", count: 1 },
    ]);
    expect(counts).toEqual({ adults: 2, children: 1, infants: 1 });
    expect(countsToAppPassengerObj(counts)).toEqual({
      adult: 2,
      child: 1,
      infant: 1,
    });
    expect(seatCountRequired(counts)).toBe(3);
  });

  test("Testing passengersMatchCounts checks every type", () => {
    const passengers = [
      { type: "ADT" },
      { type: "ADT" },
      { type: "CHD" },
    ];
    expect(countPassengerTypes(passengers)).toEqual({ ADT: 2, CHD: 1, INF: 0 });
    expect(
      passengersMatchCounts(passengers, { adults: 2, children: 1, infants: 0 }),
    ).toBe(true);
    expect(
      passengersMatchCounts(passengers, { adults: 1, children: 1, infants: 0 }),
    ).toBe(false);
  });
});

describe("Testing OTAIP fare mapping", () => {
  test("Testing mapFareToPriceBreakdown splits per passenger", () => {
    const breakdown = {
      fareBreakdowns: {
        adult: {
          base: 1000,
          tax: 100,
          serviceFee: 20,
          discount: 0,
          total: 1120,
          count: 2,
        },
        child: {
          base: 400,
          tax: 40,
          serviceFee: 8,
          discount: 0,
          total: 448,
          count: 1,
        },
      },
    };
    const price = mapFareToPriceBreakdown(breakdown, "USD");
    expect(price.base_fare).toBe(1400);
    expect(price.taxes).toBe(168);
    expect(price.total).toBe(1568);
    expect(price.per_passenger).toEqual([
      { type: "ADT", base_fare: 500, taxes: 60, total: 560 },
      { type: "CHD", base_fare: 400, taxes: 48, total: 448 },
    ]);
  });

  test("Testing mapFareToPriceBreakdown applies discounts to base fare", () => {
    const breakdown = {
      fareBreakdowns: {
        adult: {
          base: 778.7,
          tax: 77.87,
          serviceFee: 15.57,
          discount: 444.79,
          total: 427.35,
          count: 1,
        },
      },
    };
    const price = mapFareToPriceBreakdown(breakdown, "USD");
    expect(price.base_fare).toBe(333.91);
    expect(price.taxes).toBe(93.44);
    expect(price.total).toBe(427.35);
    expect(price.base_fare + price.taxes).toBeCloseTo(price.total, 2);
  });

  test("Testing mapItineraryToOffer normalises segments and pricing", () => {
    const offer = mapItineraryToOffer({
      itinerary: buildItinerary(),
      cabinClass: "economy",
      counts: { adults: 1, children: 0, infants: 0 },
      currency: "USD",
    });

    expect(offer.source).toBe("safari254");
    expect(offer.itinerary.source_id).toBe("EK0007");
    expect(offer.itinerary.connection_count).toBe(0);
    expect(offer.itinerary.total_duration_minutes).toBe(480);
    expect(offer.itinerary.segments[0]).toMatchObject({
      carrier: "EK",
      flight_number: "0007",
      origin: "DXB",
      destination: "LHR",
      duration_minutes: 480,
      aircraft: "Boeing 777",
      booking_class: "Y",
      cabin_class: "economy",
    });
    expect(offer.price.currency).toBe("USD");
    expect(offer.price.base_fare).toBeGreaterThan(0);
    expect(offer.price.total).toBeGreaterThan(offer.price.base_fare);
    expect(offer.expires_at).toBe("2027-01-05T11:30:00.000Z");
    expect(decodeOfferId(offer.offer_id)).toMatchObject({
      itineraryId: "6754d0d3f9a1b2c3d4e5f601",
      cabinClass: "economy",
      adults: 1,
    });
  });

  test("Testing getOfferSignature is stable for the same itinerary", () => {
    const offer = mapItineraryToOffer({
      itinerary: buildItinerary(),
      cabinClass: "economy",
      counts: { adults: 1, children: 0, infants: 0 },
    });
    expect(getOfferSignature(offer)).toBe("EK0007:DXB-LHR@2027-01-05");
  });

  test("Testing toOrderPrice converts OTAIP price fields", () => {
    const orderPrice = toOrderPrice({
      base_fare: 500,
      taxes: 60,
      total: 560,
      currency: "USD",
      per_passenger: [
        { type: "ADT", base_fare: 500, taxes: 60, total: 560 },
      ],
    });
    expect(orderPrice).toEqual({
      baseFare: 500,
      taxes: 60,
      total: 560,
      currency: "USD",
      perPassenger: [{ type: "ADT", baseFare: 500, taxes: 60, total: 560 }],
    });
  });
});

describe("Testing schedule flight number normalisation", () => {
  test("Testing normalizeFlightNumber strips carrier prefix and schedule suffix", () => {
    expect(normalizeFlightNumber("EK1076-1", "EK")).toBe("1076");
    expect(normalizeFlightNumber("EK0007", "ek")).toBe("0007");
    expect(normalizeFlightNumber("FZ 815", "FZ")).toBe("815");
    expect(normalizeFlightNumber("", "EK")).toBe("");
  });
});

describe("Testing OTAIP PNR and ticket inputs", () => {
  const offer = mapItineraryToOffer({
    itinerary: buildItinerary(),
    cabinClass: "economy",
    counts: { adults: 1, children: 1, infants: 0 },
  });

  test("Testing buildPnrInput maps passengers, segments and time limit", () => {
    const input = buildPnrInput({
      offer,
      passengers: [
        { firstName: "Amara", lastName: "Okafor", type: "ADT" },
        { firstName: "Zuri", lastName: "Okafor", type: "CHD" },
      ],
      contact: { email: "amara@example.com", phone: "+254700000000" },
      holdExpiresAt: new Date("2026-12-31T10:00:00.000Z"),
    });

    expect(input.gds).toBe("AMADEUS");
    expect(input.received_from).toBe("SAFARI254");
    expect(input.passengers).toEqual([
      { last_name: "OKAFOR", first_name: "AMARA", passenger_type: "ADT" },
      { last_name: "OKAFOR", first_name: "ZURI", passenger_type: "CHD" },
    ]);
    expect(input.segments).toEqual([
      {
        carrier: "EK",
        flight_number: "0007",
        booking_class: "Y",
        departure_date: "2027-01-05",
        origin: "DXB",
        destination: "LHR",
        quantity: 2,
        status: "SS",
      },
    ]);
    expect(input.ticketing).toEqual({ time_limit: "2026-12-31", type: "TL" });
    expect(input.contacts[0]).toEqual({
      phone: "+254700000000",
      email: "amara@example.com",
      type: "PASSENGER",
    });
  });

  test("Testing buildTicketInput uses per passenger fare and order locator", () => {
    const order = {
      pnrLocator: "AB12CD",
      cabinClass: "economy",
      itinerary: offer.itinerary,
      price: toOrderPrice(offer.price),
    };
    const input = buildTicketInput({
      order,
      passenger: { firstName: "Amara", lastName: "Okafor", type: "ADT" },
    });

    expect(input.record_locator).toBe("AB12CD");
    expect(input.issuing_carrier).toBe("EK");
    expect(input.passenger_name).toBe("OKAFOR/AMARA");
    expect(input.base_fare).toBe("500.00");
    expect(input.base_fare_currency).toBe("USD");
    expect(input.form_of_payment.type).toBe("INVOICE");
    expect(input.segments[0]).toMatchObject({
      carrier: "EK",
      flight_number: "0007",
      departure_date: "2027-01-05",
      departure_time: "12:00",
      booking_class: "Y",
      fare_basis: "YOW",
    });
    expect(input.taxes).toEqual([
      { code: "XT", amount: "60.00", currency: "USD" },
    ]);
  });
});
