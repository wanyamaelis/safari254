import { Hotel } from "@/lib/db/models";
import { connectToDB } from "@/lib/db/utilsDB";

function uniquePlaces(hotels) {
  const seen = new Set();
  const places = [];

  for (const hotel of hotels) {
    const city = hotel.address?.city;
    const country = hotel.address?.country;
    if (!city || !country) continue;

    const key = `${city}|${country}`;
    if (seen.has(key)) continue;
    seen.add(key);
    places.push({ city, country, type: "place" });
  }

  return places;
}

export async function GET(req) {
  const searchParams = Object.fromEntries(new URL(req.url).searchParams);
  const limit = Number(searchParams?.limit) || 10;
  const searchQuery = searchParams?.searchQuery;

  try {
    await connectToDB();

    if (!searchQuery || searchQuery.trim() === "") {
      // Newest stays first so featured safari destinations lead the suggestions.
      const hotels = await Hotel.find({ isDeleted: { $ne: true } })
        .sort({ createdAt: -1 })
        .limit(limit)
        .select("address -_id")
        .lean()
        .exec();

      return Response.json({
        success: true,
        message: "Available places fetched successfully",
        data: uniquePlaces(hotels),
      });
    }

    const searchLower = searchQuery.toLowerCase().trim();

    const hotels = await Hotel.find({
      $or: [
        {
          "address.city": {
            $regex: searchLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            $options: "i",
          },
        },
        {
          "address.country": {
            $regex: searchLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            $options: "i",
          },
        },
      ],
    })
      .limit(limit)
      .select("address -_id")
      .lean()
      .exec();

    return Response.json({
      success: true,
      message: "Available places fetched successfully",
      data: uniquePlaces(hotels),
    });
  } catch (e) {
    console.log(e);
    return Response.json(
      {
        success: false,
        message: "Error getting available places",
      },
      { status: 500 },
    );
  }
}
