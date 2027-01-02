import "server-only";
import { connectToDB } from "@/lib/db/utilsDB";
import { FlightBooking, HotelBooking } from "@/lib/db/models";
import { hydrateBookingRows } from "./bookingRows";

export const BOOKINGS_PER_PAGE = 10;

export const BOOKING_TYPE_OPTIONS = [
  { value: "all", label: "All" },
  { value: "flight", label: "Flights" },
  { value: "stay", label: "Stays" },
];

export const BOOKING_STATUS_OPTIONS = [
  { value: "all", label: "Any status" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
  { value: "failed", label: "Failed" },
];

export function parseBookingFilters(searchParams = {}) {
  const typeParam = searchParams?.type;
  const statusParam = searchParams?.status;
  const type = BOOKING_TYPE_OPTIONS.some((option) => option.value === typeParam)
    ? typeParam
    : "all";
  const status = BOOKING_STATUS_OPTIONS.some(
    (option) => option.value === statusParam,
  )
    ? statusParam
    : "all";
  const parsedPage = Number.parseInt(searchParams?.page, 10);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  return { type, status, page };
}

function bookingFilter(status, cancelledField) {
  if (status === "all") return {};
  if (status === "cancelled") return { [cancelledField]: "cancelled" };
  return { paymentStatus: status };
}

export async function getAdminBookings(filters = {}) {
  const { type = "all", status = "all", page = 1 } = filters;
  await connectToDB();

  const includeFlights = type !== "stay";
  const includeStays = type !== "flight";

  const flightFilter = bookingFilter(status, "ticketStatus");
  const hotelFilter = bookingFilter(status, "bookingStatus");

  const [flightCount, stayCount] = await Promise.all([
    includeFlights ? FlightBooking.countDocuments(flightFilter) : 0,
    includeStays ? HotelBooking.countDocuments(hotelFilter) : 0,
  ]);

  const total = flightCount + stayCount;
  const totalPages = Math.max(1, Math.ceil(total / BOOKINGS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const fetchLimit = currentPage * BOOKINGS_PER_PAGE;

  const [flights, stays] = await Promise.all([
    includeFlights && flightCount > 0
      ? FlightBooking.find(flightFilter)
          .select(
            "pnrCode userId flightItineraryId totalFare currency paymentStatus ticketStatus bookedAt createdAt",
          )
          .sort({ createdAt: -1 })
          .limit(fetchLimit)
          .lean()
      : [],
    includeStays && stayCount > 0
      ? HotelBooking.find(hotelFilter)
          .select(
            "userId hotelId totalPrice checkInDate checkOutDate paymentStatus bookingStatus bookedAt createdAt",
          )
          .sort({ createdAt: -1 })
          .limit(fetchLimit)
          .lean()
      : [],
  ]);

  const rows = await hydrateBookingRows({ flights, stays });
  const start = (currentPage - 1) * BOOKINGS_PER_PAGE;

  return {
    rows: rows.slice(start, start + BOOKINGS_PER_PAGE),
    total,
    page: currentPage,
    totalPages,
    counts: { flights: flightCount, stays: stayCount },
  };
}
