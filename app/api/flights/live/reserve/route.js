import { auth } from "@/lib/auth";
import {
  LiveFlightError,
  reserveLiveFlight,
} from "@/lib/integrations/otaip/flightOrderService";
import {
  formatZodErrors,
  liveFlightReserveSchema,
} from "@/lib/zodSchemas/liveFlight";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json(
      { success: false, message: "Please sign in to reserve a flight" },
      { status: 401 },
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json(
      { success: false, message: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const parsed = liveFlightReserveSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        success: false,
        message: "Invalid reservation request",
        errors: formatZodErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  try {
    const order = await reserveLiveFlight({
      userId: session.user.id,
      searchParams: parsed.data,
      offerId: parsed.data.offerId,
      source: parsed.data.source,
      itinerarySignature: parsed.data.itinerarySignature,
      passengers: parsed.data.passengers,
      contact: parsed.data.contact,
    });

    return Response.json(
      {
        success: true,
        message: "Flight reserved successfully",
        data: order,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof LiveFlightError) {
      return Response.json(
        { success: false, message: error.message },
        { status: error.status },
      );
    }
    console.log("[api/flights/live/reserve]", error);
    return Response.json(
      { success: false, message: "Unable to reserve this flight right now" },
      { status: 502 },
    );
  }
}
