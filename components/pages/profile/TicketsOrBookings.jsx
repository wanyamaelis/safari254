import { TabsContent, TabsList, TabsTrigger, Tabs } from "@/components/ui/tabs";

import Image from "next/image";

import { auth } from "@/lib/auth";
import { getAllFlightBookings } from "@/lib/services/flights";
import Link from "next/link";
import FlightBookingDetailsCardSmall from "./ui/FlightBookingDetailsCardSmall";
import { getOneDoc } from "@/lib/db/getOperationDB";
import { strToObjectId } from "@/lib/db/utilsDB";
import { getAllHotelBookings } from "@/lib/services/hotels";
import HotelBookingDetailsCardSmall from "./ui/HotelBookingDetailsCardSmall";
export async function TicketsOrBookings() {
  const session = await auth();

  const userId = session?.user?.id;

  const flightBookings = await getAllFlightBookings(userId);

  const hotelBookings = await getAllHotelBookings(userId);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#003580]">Your bookings</h2>
          <p className="text-sm text-[#595959]">
            All your flight tickets and stay reservations in one place.
          </p>
        </div>
        <select className="h-10 rounded-md border border-[#e7e7e7] bg-white px-3 text-sm font-medium text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-[#006ce4]">
          <option value="all">All bookings</option>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
        </select>
      </div>
      <div className="mb-4 flex items-center gap-6">
        <Tabs defaultValue="flights" className="w-full">
          <TabsList className="mb-4 flex h-auto w-full flex-col justify-start gap-1 rounded-lg border border-[#e7e7e7] bg-white p-1 shadow-xs sm:w-fit sm:flex-row">
            <TabsTrigger
              value="flights"
              className="h-10 w-full gap-2 rounded-md px-5 font-bold text-[#003580] data-[state=active]:bg-[#ebf3ff] data-[state=active]:text-[#006ce4] sm:w-auto"
            >
              <Image
                width={20}
                height={20}
                src={"/icons/airplane-filled.svg"}
                alt=""
              />
              <span>Flights</span>
            </TabsTrigger>
            <TabsTrigger
              value="stays"
              className="h-10 w-full gap-2 rounded-md px-5 font-bold text-[#003580] data-[state=active]:bg-[#ebf3ff] data-[state=active]:text-[#006ce4] sm:w-auto"
            >
              <Image
                width={20}
                height={20}
                src={"/icons/bed-filled.svg"}
                alt=""
              />
              <span>Stays</span>
            </TabsTrigger>
          </TabsList>
          <TabsContent className="flex flex-col gap-3" value="flights">
            {!flightBookings.length && (
              <NoBookingFound
                message={
                  <>
                    You don&apos;t have any flight booking yet. Go to{" "}
                    <Link href="/flights">flights</Link> to book a flight
                  </>
                }
              />
            )}

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {flightBookings.map(async (booking) => {
                const flightData = await getOneDoc(
                  "FlightItinerary",
                  {
                    _id: strToObjectId(booking.flightItineraryId),
                  },
                  ["flight"],
                );
                const bookingDetails = {
                  key: booking._id,
                  bookingStatus: booking.ticketStatus,
                  paymentStatus: booking.paymentStatus,
                  cancellationPolicy:
                    flightData.carrierInCharge.airlinePolicy.cancellationPolicy,
                  bookedAt: booking.createdAt,
                  itineraryFlightNumber: flightData.flightCode,
                  pnrCode: booking.pnrCode,
                  passengers: booking.passengers.map((p) => {
                    const seatDetails = booking.selectedSeats.find(
                      (s) => s.passengerId === p._id,
                    );
                    return {
                      key: p._id,
                      fullName: p.firstName + " " + p.lastName,
                      passengerType: p.passengerType,
                      seatNumber: seatDetails.seatId.seatNumber,
                      seatClass: seatDetails.seatId.class,
                    };
                  }),
                  segments: flightData.segmentIds.map((s) => {
                    return {
                      key: s._id,
                      flightNumber: s.flightNumber,
                      airplaneModelName: s.airplaneId.model,
                      airlineName: s.airlineId.name,
                      airlineIataCode: s.airlineId.iataCode,
                      departureDateTime: s.from.scheduledDeparture,
                      departureAirportIataCode: s.from.airport.iataCode,
                      departureAirportName: s.from.airport.name,
                      arrivalDateTime: s.to.scheduledArrival,
                      arrivalAirportIataCode: s.to.airport.iataCode,
                      arrivalAirportName: s.to.airport.name,
                      flightDurationMinutes: s.durationMinutes,
                      gate: s.from.gate,
                      terminal: s.from.terminal,
                    };
                  }),
                };
                return (
                  <FlightBookingDetailsCardSmall
                    key={bookingDetails.key}
                    bookingDetails={bookingDetails}
                    className={"mx-auto"}
                  />
                );
              })}
            </div>
          </TabsContent>
          <TabsContent value="stays">
            {hotelBookings.length === 0 && (
              <NoBookingFound
                message={
                  <>
                    You don&apos;t have any hotel booking yet. Go to{" "}
                    <Link href="/hotels">hotels</Link> to book a room
                  </>
                }
              />
            )}

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {hotelBookings.map(async (booking) => {
                const hotelData = await getOneDoc(
                  "Hotel",
                  {
                    _id: strToObjectId(booking.hotelId),
                  },
                  ["hotel"],
                );
                return (
                  <HotelBookingDetailsCardSmall
                    key={booking._id}
                    hotelDetails={hotelData}
                    bookingDetails={booking}
                    className={"mx-auto"}
                  />
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
function NoBookingFound({ message }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-[#e7e7e7] bg-white p-10 text-center">
      <div className="text-lg font-bold text-[#003580]">No bookings yet</div>
      <div className="max-w-md text-sm text-[#595959]">{message}</div>
    </div>
  );
}
