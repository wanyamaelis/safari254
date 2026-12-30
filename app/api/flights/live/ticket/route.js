import { auth } from "@/lib/auth";
import {
  LiveFlightError,
  issueLiveTicket,
} from "@/lib/integrations/otaip/flightOrderService";
import {
  formatZodErrors,
  liveFlightTicketSchema,
} from "@/lib/zodSchemas/liveFlight";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json(
      { success: false, message: "Please sign in to issue a ticket" },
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

  const parsed = liveFlightTicketSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        success: false,
        message: "Invalid ticket request",
        errors: formatZodErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  try {
    const order = await issueLiveTicket({
      userId: session.user.id,
      orderId: parsed.data.orderId,
    });

    return Response.json({
      success: true,
      message: "Ticket issued successfully",
      data: order,
    });
  } catch (error) {
    if (error instanceof LiveFlightError) {
      return Response.json(
        { success: false, message: error.message },
        { status: error.status },
      );
    }
    console.log("[api/flights/live/ticket]", error);
    return Response.json(
      { success: false, message: "Unable to issue this ticket right now" },
      { status: 502 },
    );
  }
}
