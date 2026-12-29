const DEFAULT_NIGHTS = 3;

// UTC midnight keeps the generated URL identical during SSR and hydration.
function utcMidnightDaysFromNow(days) {
  const now = new Date();
  return Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + days,
  );
}

export function getDefaultStayDates(daysFromNow = 7, nights = DEFAULT_NIGHTS) {
  const checkIn = utcMidnightDaysFromNow(daysFromNow);
  const checkOut = checkIn + nights * 24 * 60 * 60 * 1000;
  return { checkIn, checkOut };
}

export function buildHotelSearchUrl({
  city,
  country,
  checkIn,
  checkOut,
  rooms = 1,
  guests = 2,
}) {
  const dates =
    checkIn && checkOut ? { checkIn, checkOut } : getDefaultStayDates();

  const params = new URLSearchParams({
    city,
    country,
    checkIn: String(new Date(dates.checkIn).getTime()),
    checkOut: String(new Date(dates.checkOut).getTime()),
    rooms: String(rooms),
    guests: String(guests),
  });

  return `/hotels/search/${encodeURIComponent(params.toString())}`;
}
