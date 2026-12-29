import { connectToDB } from "@/lib/db/utilsDB";
import { Hotel, HotelRoom } from "@/lib/db/models";
import { generateSafariHotelsDB } from "@/lib/db/generateForDB/hotels/generateSafariHotels";

async function uploadSafariHotelsDB({ force = false } = {}) {
  await connectToDB();

  const counts = { hotels: 0, rooms: 0, skipped: 0 };

  for (const { hotel, rooms } of generateSafariHotelsDB()) {
    const existing = await Hotel.findOne({ slug: hotel.slug })
      .select("_id rooms")
      .lean();

    if (existing && !force) {
      counts.skipped += 1;
      continue;
    }

    if (existing) {
      await HotelRoom.deleteMany({ hotelId: existing._id });
      await Hotel.deleteOne({ _id: existing._id });
    }

    await HotelRoom.insertMany(rooms);
    await Hotel.create(hotel);

    counts.hotels += 1;
    counts.rooms += rooms.length;
  }

  return counts;
}

export async function POST(req) {
  if (
    req.headers.get("Authorization") !==
    `Bearer ${process.env.API_SECRET_TOKEN}`
  ) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const force = new URL(req.url).searchParams.get("force") === "true";
    console.log("Uploading safari hotels DB");
    const counts = await uploadSafariHotelsDB({ force });
    console.log("Safari hotels DB uploaded successfully", counts);
    return Response.json({
      success: true,
      message: "Safari hotels DB uploaded successfully",
      ...counts,
    });
  } catch (error) {
    console.error("Error uploading safari hotels DB:", error);
    return Response.json(
      {
        success: false,
        message: "Error uploading safari hotels DB",
      },
      { status: 500 },
    );
  }
}
