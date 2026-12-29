import { Airport } from "@/lib/db/models";
import { connectToDB } from "@/lib/db/utilsDB";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(req) {
  const searchParams = Object.fromEntries(new URL(req.url).searchParams);
  const limit = Number(searchParams?.limit) || 10;
  const searchQuery = searchParams?.searchQuery;

  try {
    await connectToDB();

    const searchLower = searchQuery?.toLowerCase().trim();
    const filter = searchLower
      ? {
          $or: [
            { iataCode: { $regex: escapeRegex(searchLower), $options: "i" } },
            { name: { $regex: escapeRegex(searchLower), $options: "i" } },
            { city: { $regex: escapeRegex(searchLower), $options: "i" } },
          ],
        }
      : {};

    const airports = await Airport.find(filter)
      .limit(limit)
      .select("iataCode name city -_id")
      .exec();

    return Response.json({
      success: true,
      message: "Available airports fetched successfully",
      data: airports,
    });
  } catch (error) {
    console.log(error);
    return Response.json(
      { success: false, message: "Something went wrong" },
      { status: 500 },
    );
  }
}
