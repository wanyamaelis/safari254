import { priceLiveOffer } from "@/lib/integrations/otaip/flightOrderService";
import {
  formatZodErrors,
  liveFlightPriceSchema,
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

  const parsed = liveFlightPriceSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        success: false,
        message: "Invalid pricing request",
        errors: formatZodErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  try {
    const result = await priceLiveOffer({
      offerId: parsed.data.offerId,
      source: parsed.data.source,
      searchParams: parsed.data.search,
      itinerarySignature: parsed.data.itinerarySignature,
      currency: parsed.data.currency,
    });

    if (!result.available) {
      return Response.json(
        { success: false, message: "This fare is no longer available" },
        { status: 409 },
      );
    }

    return Response.json({
      success: true,
      message: "Fare re-priced successfully",
      data: result,
    });
  } catch (error) {
    console.log("[api/flights/live/price]", error);
    return Response.json(
      { success: false, message: "Unable to price this fare right now" },
      { status: 502 },
    );
  }
}
