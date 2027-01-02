import "server-only";
import { connectToDB } from "@/lib/db/utilsDB";
import {
  FlightBooking,
  FlightPayment,
  Hotel,
  HotelBooking,
  HotelPayment,
  PropertyType,
  SafariDestination,
  User,
} from "@/lib/db/models";
import { hydrateBookingRows } from "./bookingRows";
import { monthKey, roundMoney } from "./format";

const MONTHS_BACK = 6;
const RECENT_BOOKINGS_LIMIT = 6;

function toNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function facetTotal(rows) {
  return roundMoney(toNumber(rows?.[0]?.total));
}

async function getPaymentSummary(
  Model,
  { sinceSeconds, last30Start, prev30Start, nowSeconds },
) {
  const [result] = await Model.aggregate([
    {
      $facet: {
        total: [{ $group: { _id: null, total: { $sum: "$amount" } } }],
        last30: [
          { $match: { paymentDate: { $gte: last30Start, $lte: nowSeconds } } },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ],
        prev30: [
          { $match: { paymentDate: { $gte: prev30Start, $lt: last30Start } } },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ],
        monthly: [
          { $match: { paymentDate: { $gte: sinceSeconds, $lte: nowSeconds } } },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: "%Y-%m",
                  date: { $toDate: { $multiply: ["$paymentDate", 1000] } },
                },
              },
              total: { $sum: "$amount" },
            },
          },
        ],
      },
    },
  ]);

  return {
    total: facetTotal(result?.total),
    last30: facetTotal(result?.last30),
    prev30: facetTotal(result?.prev30),
    monthly: Object.fromEntries(
      (result?.monthly || []).map((row) => [
        row._id,
        roundMoney(toNumber(row.total)),
      ]),
    ),
  };
}

async function getPaymentStatusCounts(Model) {
  const rows = await Model.aggregate([
    { $group: { _id: "$paymentStatus", count: { $sum: 1 } } },
  ]);
  const counts = { paid: 0, pending: 0, refunded: 0, failed: 0 };
  rows.forEach((row) => {
    if (row._id in counts) counts[row._id] += row.count;
  });
  return counts;
}

async function getMonthlyBookingCounts(Model, sinceDate) {
  const rows = await Model.aggregate([
    { $match: { createdAt: { $gte: sinceDate } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
        count: { $sum: 1 },
      },
    },
  ]);
  return Object.fromEntries(rows.map((row) => [row._id, row.count]));
}

export async function getAdminDashboardData() {
  await connectToDB();

  const now = new Date();
  const nowSeconds = Math.floor(now.getTime() / 1000);
  const dayInSeconds = 24 * 60 * 60;
  const last30Start = nowSeconds - 30 * dayInSeconds;
  const prev30Start = nowSeconds - 60 * dayInSeconds;

  const months = [];
  for (let offset = MONTHS_BACK - 1; offset >= 0; offset -= 1) {
    months.push(
      new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1)),
    );
  }
  const windowStart = months[0];
  const sinceSeconds = Math.floor(windowStart.getTime() / 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [
    flightPayments,
    hotelPayments,
    flightStatus,
    hotelStatus,
    flightMonthlyCounts,
    hotelMonthlyCounts,
    usersTotal,
    newUsers30d,
    totalFlightBookings,
    totalHotelBookings,
    destinationsTotal,
    destinationsActive,
    propertyTypesTotal,
    propertyTypesActive,
    hotelsTotal,
    currencyRows,
    recentFlights,
    recentStays,
  ] = await Promise.all([
    getPaymentSummary(FlightPayment, {
      sinceSeconds,
      last30Start,
      prev30Start,
      nowSeconds,
    }),
    getPaymentSummary(HotelPayment, {
      sinceSeconds,
      last30Start,
      prev30Start,
      nowSeconds,
    }),
    getPaymentStatusCounts(FlightBooking),
    getPaymentStatusCounts(HotelBooking),
    getMonthlyBookingCounts(FlightBooking, windowStart),
    getMonthlyBookingCounts(HotelBooking, windowStart),
    User.countDocuments({}),
    User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    FlightBooking.countDocuments({}),
    HotelBooking.countDocuments({}),
    SafariDestination.countDocuments({}),
    SafariDestination.countDocuments({ isActive: { $ne: false } }),
    PropertyType.countDocuments({}),
    PropertyType.countDocuments({ isActive: { $ne: false } }),
    Hotel.countDocuments({}),
    FlightBooking.aggregate([
      { $group: { _id: "$currency", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ]),
    FlightBooking.find({})
      .select(
        "pnrCode userId flightItineraryId totalFare currency paymentStatus ticketStatus bookedAt createdAt",
      )
      .sort({ createdAt: -1 })
      .limit(RECENT_BOOKINGS_LIMIT)
      .lean(),
    HotelBooking.find({})
      .select(
        "userId hotelId totalPrice checkInDate checkOutDate paymentStatus bookingStatus bookedAt createdAt",
      )
      .sort({ createdAt: -1 })
      .limit(RECENT_BOOKINGS_LIMIT)
      .lean(),
  ]);

  const currency = currencyRows?.[0]?._id || "USD";

  const monthly = months.map((date) => {
    const key = monthKey(date);
    const flights = roundMoney(flightPayments.monthly[key] || 0);
    const stays = roundMoney(hotelPayments.monthly[key] || 0);
    return {
      key,
      month: date.toLocaleString("en-US", {
        month: "short",
        timeZone: "UTC",
      }),
      flights,
      stays,
      revenue: roundMoney(flights + stays),
      bookings: (flightMonthlyCounts[key] || 0) + (hotelMonthlyCounts[key] || 0),
    };
  });

  const revenueTotal = roundMoney(flightPayments.total + hotelPayments.total);
  const revenueLast30 = roundMoney(
    flightPayments.last30 + hotelPayments.last30,
  );
  const revenuePrev30 = roundMoney(flightPayments.prev30 + hotelPayments.prev30);
  const revenueDeltaPct =
    revenuePrev30 > 0
      ? Math.round(((revenueLast30 - revenuePrev30) / revenuePrev30) * 100)
      : null;

  const recentBookings = (
    await hydrateBookingRows({ flights: recentFlights, stays: recentStays })
  ).slice(0, RECENT_BOOKINGS_LIMIT);

  return {
    generatedAt: now.toISOString(),
    currency,
    kpis: {
      revenueTotal,
      revenueLast30,
      revenuePrev30,
      revenueDeltaPct,
      bookingsTotal: totalFlightBookings + totalHotelBookings,
      flightBookings: totalFlightBookings,
      hotelBookings: totalHotelBookings,
      paidBookings: flightStatus.paid + hotelStatus.paid,
      pendingBookings: flightStatus.pending + hotelStatus.pending,
      usersTotal,
      newUsers30d,
    },
    monthly,
    statusBreakdown: [
      {
        key: "paid",
        label: "Paid",
        value: flightStatus.paid + hotelStatus.paid,
      },
      {
        key: "pending",
        label: "Pending",
        value: flightStatus.pending + hotelStatus.pending,
      },
      {
        key: "refunded",
        label: "Refunded",
        value: flightStatus.refunded + hotelStatus.refunded,
      },
      {
        key: "failed",
        label: "Failed",
        value: flightStatus.failed + hotelStatus.failed,
      },
    ],
    recentBookings,
    catalogue: {
      destinations: destinationsTotal,
      activeDestinations: destinationsActive,
      propertyTypes: propertyTypesTotal,
      activePropertyTypes: propertyTypesActive,
      hotels: hotelsTotal,
    },
  };
}
