import { SearchFlightsForm } from "@/components/sections/SearchFlightsForm";
import { FlightDestinations } from "@/components/pages/flights/sections/FlightDestinations";
import { auth } from "@/lib/auth";
import { getRecentSearches } from "@/lib/services";
import { RecentSearches } from "@/components/sections/RecentSearches";
import { Plane, ShieldCheck, Clock, Luggage, Radio } from "lucide-react";
import Link from "next/link";

export default async function Flights() {
  const session = await auth();
  const isLoggedIn = !!session?.user;
  const recentSearches = isLoggedIn
    ? await getRecentSearches(session?.user?.id, "flight", 10)
    : [];

  return (
    <div className="min-h-screen bg-[#f5f7fa]">
      {/* Booking.com Flights Hero (#003580) */}
      <section className="bg-[#003580] text-white pt-8 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
            <Plane className="h-3.5 w-3.5" />
            <span>Matson Flight Search</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
            Compare and book safari & domestic flights
          </h1>
          <p className="text-base sm:text-lg text-white/90 max-w-2xl font-normal leading-relaxed">
            Discover great flight deals connecting Nairobi, Kilimanjaro, Cape Town, Serengeti, and regional safari hubs.
          </p>
        </div>
      </section>

      {/* Booking.com Search Bar with Yellow Container */}
      <div className="-mt-8 px-4 sm:px-6 lg:px-8 relative z-20">
        <div className="max-w-7xl mx-auto rounded-xl bg-[#febb02] p-1 sm:p-1.5 shadow-2xl">
          <div className="rounded-lg bg-white p-4 sm:p-6">
            <div className="mb-4 text-base font-bold text-[#1a1a1a] flex items-center gap-2">
              <Plane className="h-5 w-5 text-[#006ce4]" />
              <span>Where are you flying?</span>
            </div>
            <SearchFlightsForm />
          </div>
        </div>
      </div>

      <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/flights/live"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#006ce4]/30 bg-white px-4 py-3 text-sm shadow-xs transition hover:border-[#006ce4]"
        >
          <span className="flex items-center gap-2 font-semibold text-[#1a1a1a]">
            <Radio className="h-4 w-4 shrink-0 text-[#006ce4]" />
            New: live search, reservation and e-ticketing powered by OTAIP
            open-source agents
          </span>
          <span className="font-bold text-[#006ce4]">Open live booking →</span>
        </Link>
      </div>

      {/* Flight Value Pillars */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3.5 shadow-xs">
            <ShieldCheck className="h-5 w-5 text-[#008009] shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-[#1a1a1a] block">No Hidden Fees</span>
              <span className="text-[#595959]">Fares include mandatory taxes and airport fees</span>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3.5 shadow-xs">
            <Luggage className="h-5 w-5 text-[#006ce4] shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-[#1a1a1a] block">Safari Baggage Included</span>
              <span className="text-[#595959]">Special bush flight baggage policies clearly shown</span>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3.5 shadow-xs">
            <Clock className="h-5 w-5 text-[#003580] shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-[#1a1a1a] block">Instant Confirmation</span>
              <span className="text-[#595959]">E-tickets and bush airstrip coordinates issued immediately</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 space-y-12 mb-16">
        {isLoggedIn && <RecentSearches searchesArr={recentSearches} />}
        <FlightDestinations />
      </main>
    </div>
  );
}
