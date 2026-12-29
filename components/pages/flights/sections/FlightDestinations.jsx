import "server-only";
import { SectionTitle } from "@/components/SectionTitle";
import Link from "next/link";
import Image from "next/image";
import { Plane, MapPin } from "lucide-react";
import { cookies } from "next/headers";
import { addDays } from "date-fns";
import { formatDateToYYYYMMDD } from "@/lib/utils";
import { getPopularFlightDestinations } from "@/lib/services/flights";
import { Skeleton } from "@/components/ui/skeleton";
import dynamic from "next/dynamic";

export const FlightDestinations = dynamic(
  () => Promise.resolve(DestinationsSection),
  {
    ssr: true,
    loading: () => <FlightDestinationLoading />,
  },
);

const flightPricesMock = [120, 95, 145, 180, 110, 160, 210, 135];
const FALLBACK_DESTINATION_IMAGE =
  "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800&auto=format&fit=crop&q=80";

const isUsableImage = (value) =>
  typeof value === "string" && /^(https?:\/\/|\/)/.test(value);

async function DestinationsSection() {
  const popularDestinations = await getPopularFlightDestinations(8);
  const timeZone = cookies().get("timeZone")?.value || "UTC";

  return (
    <section className="mx-auto w-full">
      <div className="mb-4 md:mb-6">
        <SectionTitle
          title="Trending Flight Destinations"
          subTitle="Popular bush and regional flight routes with competitive fares and trusted airlines"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {popularDestinations.map((destination, idx) => {
          const data = {
            id: destination._id || `flight-${idx}`,
            name: (destination.city || "Nairobi") + ", " + (destination.country || "Kenya"),
            city: destination.city || "Nairobi",
            country: destination.country || "Kenya",
            code: destination.iataCode || "NBO",
            image: isUsableImage(destination.image)
              ? destination.image
              : FALLBACK_DESTINATION_IMAGE,
          };

          const filterOutCurrentDestination = popularDestinations.filter(
            (d) => d._id !== data.id,
          );
          const randomFrom =
            filterOutCurrentDestination[
              Math.floor(Math.random() * (filterOutCurrentDestination.length || 1))
            ] || { iataCode: "NBO", name: "Jomo Kenyatta Airport", city: "Nairobi" };

          const searchParams = new URLSearchParams();
          searchParams.set(
            "from",
            (randomFrom.iataCode || "NBO") +
              "_" +
              (randomFrom.name || "Nairobi") +
              "_" +
              (randomFrom.city || "Nairobi"),
          );
          searchParams.set(
            "to",
            data.code + "_" + data.name + "_" + data.city,
          );
          searchParams.set("tripType", "one_way");
          searchParams.set(
            "desiredDepartureDate",
            formatDateToYYYYMMDD(addDays(new Date(), 1), timeZone),
          );
          searchParams.set("desiredReturnDate", "");
          searchParams.set("class", "economy");
          searchParams.set("passengers", "adults-1_children-0_infants-0");

          const url = `/flights/search/${encodeURIComponent(searchParams.toString())}`;
          const price = flightPricesMock[idx % flightPricesMock.length];

          return (
            <Link key={data.id} href={url} className="group block focus-visible:outline-none">
              <div className="flex flex-col h-full rounded-lg border border-gray-200 bg-white overflow-hidden transition-all duration-200 hover:border-gray-300 hover:shadow-md">
                {/* Image */}
                <div className="relative h-44 w-full overflow-hidden bg-gray-100">
                  <Image
                    src={data.image}
                    alt={data.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {/* IATA Code badge in Booking blue */}
                  <span className="absolute top-2.5 left-2.5 rounded-[4px] bg-[#003580] px-2 py-0.5 text-xs font-black text-white shadow-xs tracking-wider">
                    {data.code}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 rounded-[4px] bg-black/60 backdrop-blur-xs px-2 py-0.5 text-[10px] font-semibold text-white">
                    Direct Flight
                  </span>
                </div>

                {/* Content */}
                <div className="flex flex-col flex-1 p-3.5 justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#1a1a1a] group-hover:text-[#006ce4] transition-colors line-clamp-1">
                      {data.city}
                    </h3>
                    <p className="text-xs text-[#595959]">{data.country}</p>
                    <div className="mt-2 flex items-center gap-1 text-xs text-[#006ce4] font-medium">
                      <Plane className="h-3.5 w-3.5" />
                      <span>Domestic & Bush Flights</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100 flex items-end justify-between">
                    <span className="text-xs text-[#595959]">Fares from</span>
                    <span className="text-base font-extrabold text-[#1a1a1a]">
                      ${price}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function FlightDestinationLoading() {
  return (
    <section className="mx-auto w-full">
      <div className="mb-4 md:mb-6">
        <Skeleton className="h-8 w-64 mb-2" />
        <Skeleton className="h-4 w-96" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, el) => (
          <div key={el} className="rounded-lg border border-gray-200 bg-white overflow-hidden">
            <Skeleton className="h-44 w-full" />
            <div className="p-3.5 space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
