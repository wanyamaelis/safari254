import { Nav } from "@/components/sections/Nav";
import { SearchFlightsAndStaysFormShortcut } from "@/components/pages/home/sections/SearchFlightsAndStaysFormShortcut";
import { HeroSafariCarousel } from "@/components/pages/home/sections/HeroSafariCarousel";
import { FindFlightAndHotelcards } from "@/components/pages/home/sections/FindFlightAndHotelCards";
import { Reviews } from "@/components/pages/home/sections/Reviews";
import { Footer } from "@/components/sections/Footer";
import { auth } from "@/lib/auth";
import { FlightDestinations } from "@/components/pages/flights/sections/FlightDestinations";
import { PopularHotelDestinations } from "@/components/pages/hotels/sections/PopularHotelDestinations";
import { BrowsePropertyTypes } from "@/components/pages/home/sections/BrowsePropertyTypes";
import { ShieldCheck, Sparkles, Headphones, Compass } from "lucide-react";
import Link from "next/link";
import routes from "@/data/routes.json";
import { getHomepageSafariDestinations } from "@/lib/services/homepage";

export default async function HomePage() {
  const session = await auth();
  const safariDestinations = await getHomepageSafariDestinations();

  return (
    <div className="min-h-screen bg-[#f5f7fa] flex flex-col font-sans">
      {/* Booking.com Signature Header */}
      <Nav session={session} type="home" />

      {/* Booking.com Signature Hero Banner (#003580) */}
      <section className="w-full bg-[#003580] text-white pt-8 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
            <Compass className="h-3.5 w-3.5 text-[#febb02]" />
            <span>Official Matson Safaris Booking Portal</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
            Find your next safari adventure
          </h1>
          <p className="text-base sm:text-lg text-white/90 max-w-2xl font-normal leading-relaxed">
            Search deals on luxury safari lodges, tented wilderness camps, domestic bush flights, and unforgettable game drives across Africa.
          </p>
        </div>
      </section>

      {/* Booking.com Search Bar with -mt to overlap hero */}
      <div className="-mt-8 px-4 sm:px-6 lg:px-8 relative z-20">
        <SearchFlightsAndStaysFormShortcut />
      </div>

      {/* Hero Section Featured Safari Destinations Carousel (Touch-friendly, responsive) */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-6">
        <HeroSafariCarousel destinations={safariDestinations} />
      </div>

      {/* Booking.com Value Props & Genius Banner */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-6">
        {/* Genius Member Promo Banner */}
        <div className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#febb02] text-[#1a1a1a]">
              <Sparkles className="h-5 w-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-[#1a1a1a]">
                  Matson Safaris Genius
                </span>
                <span className="text-[10px] uppercase font-bold bg-[#003580] text-white px-1.5 py-0.5 rounded-[3px]">
                  Rewards
                </span>
              </div>
              <p className="text-xs text-[#595959] mt-0.5">
                Sign in to save 10% or more on selected lodges and safari excursions with your free Matson account.
              </p>
            </div>
          </div>
          {!session?.user && (
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={routes.login.path}
                className="rounded-[4px] bg-[#006ce4] hover:bg-[#0057b8] text-white text-xs sm:text-sm font-bold px-4 py-2 transition-colors"
              >
                Sign in
              </Link>
              <Link
                href={routes.signup.path}
                className="rounded-[4px] border border-[#006ce4] text-[#006ce4] hover:bg-[#f0f6fd] text-xs sm:text-sm font-bold px-4 py-2 transition-colors"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* 3 Booking.com Guarantee Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3.5 shadow-xs">
            <ShieldCheck className="h-5 w-5 text-[#008009] shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-[#1a1a1a] block">Free Cancellation</span>
              <span className="text-[#595959]">Available on most safari rooms</span>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3.5 shadow-xs">
            <Compass className="h-5 w-5 text-[#006ce4] shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-[#1a1a1a] block">2,000+ Safari Stays</span>
              <span className="text-[#595959]">Maasai Mara, Serengeti, Kruger & more</span>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3.5 shadow-xs">
            <Headphones className="h-5 w-5 text-[#003580] shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-[#1a1a1a] block">24/7 Safari Support</span>
              <span className="text-[#595959]">Dedicated travel coordinators</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Sections */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-10 space-y-12 mb-16 flex-1">
        <BrowsePropertyTypes />
        <PopularHotelDestinations />
        <FlightDestinations />
        <FindFlightAndHotelcards />
        <Reviews />
      </main>

      {/* Booking.com Footer */}
      <Footer />
    </div>
  );
}
