import "server-only";
import { FlightItinerary, Hotel, User } from "@/lib/db/models";
import { bookingStatusKey, formatDayMonth, roundMoney } from "./format";

function uniqueIds(values) {
  return [...new Set(values.filter(Boolean).map((value) => String(value)))];
}

function guestName(user) {
  if (!user) return "Guest";
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  return name || "Guest";
}

function toIso(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function stayDates(checkIn, checkOut) {
  const from = formatDayMonth(checkIn);
  const to = formatDayMonth(checkOut);
  if (from && to) return `${from} – ${to}`;
  return from || "Safari stay";
}

export async function hydrateBookingRows({ flights = [], stays = [] }) {
  const userIds = uniqueIds([
    ...flights.map((booking) => booking.userId),
    ...stays.map((booking) => booking.userId),
  ]);
  const hotelIds = uniqueIds(stays.map((booking) => booking.hotelId));
  const itineraryIds = uniqueIds(
    flights.map((booking) => booking.flightItineraryId),
  );

  const [users, hotels, itineraries] = await Promise.all([
    userIds.length
      ? User.find({ _id: { $in: userIds } })
          .select("firstName lastName email")
          .lean()
      : [],
    hotelIds.length
      ? Hotel.find({ _id: { $in: hotelIds } })
          .select("name")
          .lean()
      : [],
    itineraryIds.length
      ? FlightItinerary.find({ _id: { $in: itineraryIds } })
          .select("departureAirportId arrivalAirportId flightCode")
          .lean()
      : [],
  ]);

  const userById = new Map(users.map((user) => [String(user._id), user]));
  const hotelById = new Map(hotels.map((hotel) => [String(hotel._id), hotel]));
  const itineraryById = new Map(
    itineraries.map((itinerary) => [String(itinerary._id), itinerary]),
  );

  const flightRows = flights.map((booking) => {
    const user = userById.get(String(booking.userId));
    const itinerary = itineraryById.get(String(booking.flightItineraryId));
    const route =
      itinerary?.departureAirportId && itinerary?.arrivalAirportId
        ? `${itinerary.departureAirportId} → ${itinerary.arrivalAirportId}`
        : "Flight booking";

    return {
      id: String(booking._id),
      type: "flight",
      reference: booking.pnrCode || "—",
      guestName: guestName(user),
      guestEmail: user?.email || "",
      summary: route,
      detail: itinerary?.flightCode
        ? `Flight ${itinerary.flightCode}`
        : "Flight",
      amount: roundMoney(booking.totalFare),
      currency: booking.currency || "USD",
      status: bookingStatusKey({
        paymentStatus: booking.paymentStatus,
        tripStatus: booking.ticketStatus,
      }),
      date: toIso(booking.bookedAt || booking.createdAt),
    };
  });

  const stayRows = stays.map((booking) => {
    const user = userById.get(String(booking.userId));
    const hotel = hotelById.get(String(booking.hotelId));

    return {
      id: String(booking._id),
      type: "stay",
      reference: `STAY-${String(booking._id).slice(-6).toUpperCase()}`,
      guestName: guestName(user),
      guestEmail: user?.email || "",
      summary: hotel?.name || "Safari stay",
      detail: stayDates(booking.checkInDate, booking.checkOutDate),
      amount: roundMoney(booking.totalPrice),
      currency: "USD",
      status: bookingStatusKey({
        paymentStatus: booking.paymentStatus,
        tripStatus: booking.bookingStatus,
      }),
      date: toIso(booking.bookedAt || booking.createdAt),
    };
  });

  return [...flightRows, ...stayRows].sort((a, b) => {
    const aTime = a.date ? Date.parse(a.date) : 0;
    const bTime = b.date ? Date.parse(b.date) : 0;
    return bTime - aTime;
  });
}
