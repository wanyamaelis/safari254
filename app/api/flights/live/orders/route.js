import { auth } from "@/lib/auth";
import { listLiveFlightOrders } from "@/lib/integrations/otaip/flightOrderService";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json(
      { success: false, message: "Please sign in to view your reservations" },
      { status: 401 },
    );
  }

  try {
    const orders = await listLiveFlightOrders(session.user.id);
    return Response.json({
      success: true,
      message: "Reservations fetched successfully",
      data: orders,
    });
  } catch (error) {
    console.log("[api/flights/live/orders]", error);
    return Response.json(
      { success: false, message: "Unable to load reservations right now" },
      { status: 502 },
    );
  }
}
