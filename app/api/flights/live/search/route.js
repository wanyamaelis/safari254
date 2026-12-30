import { searchLiveFlights } from "@/lib/integrations/otaip/flightOrderService";
import {
  formatZodErrors,
  liveFlightSearchSchema,
} from "@/lib/zodSchemas/liveFlight";

export const dynamic = "force-dynamic";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json(
      { success: false, message: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const parsed = liveFlightSearchSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        success: false,
        message: "Invalid search parameters",
        errors: formatZodErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  try {
    const result = await searchLiveFlights(parsed.data);
    return Response.json({
      success: true,
      message: "Live flight offers fetched successfully",
      data: result,
    });
  } catch (error) {
    console.log("[api/flights/live/search]", error);
    return Response.json(
      { success: false, message: "Unable to search live flights right now" },
      { status: 502 },
    );
  }
}
