"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { buildHotelSearchUrl } from "@/lib/helpers/hotels/buildHotelSearchUrl";
import {
  MapPin,
  ArrowRight,
  Star,
  Search,
  Sparkles,
  Building2,
  Palmtree,
  Compass,
  Tag,
  Percent,
  X,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";

// Safe fallback destinations for instant render while API responds or in offline environments
const INITIAL_DESTINATIONS = [
  {
    id: "dest-paris",
    name: "Paris",
    country: "France",
    region: "Europe",
    categories: ["Europe", "City Breaks", "Romantic"],
    image:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-blue-600 via-indigo-700 to-slate-900",
    dealsCount: 1420,
    startingPrice: 89,
    originalPrice: 125,
    discountPercent: 28,
    currency: "USD",
    rating: 4.8,
    reviewCount: 4210,
    badge: "Genius Deal",
    tagline: "Eiffel Tower, world-class art, and romantic cafe terraces",
    dealsUrl: buildHotelSearchUrl({ city: "Paris", country: "France" }),
  },
  {
    id: "dest-tokyo",
    name: "Tokyo",
    country: "Japan",
    region: "Asia",
    categories: ["Asia", "City Breaks"],
    image:
      "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-rose-600 via-purple-700 to-indigo-900",
    dealsCount: 1890,
    startingPrice: 75,
    originalPrice: 110,
    discountPercent: 31,
    currency: "USD",
    rating: 4.9,
    reviewCount: 5120,
    badge: "Trending",
    tagline: "Futuristic skyscrapers, historic temples, and exquisite cuisine",
    dealsUrl: buildHotelSearchUrl({ city: "Tokyo", country: "Japan" }),
  },
  {
    id: "dest-rome",
    name: "Rome",
    country: "Italy",
    region: "Europe",
    categories: ["Europe", "City Breaks", "Romantic"],
    image:
      "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-amber-600 via-orange-700 to-stone-900",
    dealsCount: 1150,
    startingPrice: 68,
    originalPrice: 95,
    discountPercent: 28,
    currency: "USD",
    rating: 4.8,
    reviewCount: 3840,
    badge: "Top Rated",
    tagline: "Ancient wonders, Renaissance piazzas, and authentic pasta",
    dealsUrl: buildHotelSearchUrl({ city: "Rome", country: "Italy" }),
  },
  {
    id: "dest-new-york",
    name: "New York",
    country: "United States",
    region: "Americas",
    categories: ["Americas", "City Breaks"],
    image:
      "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-cyan-700 via-blue-800 to-slate-900",
    dealsCount: 2340,
    startingPrice: 120,
    originalPrice: 175,
    discountPercent: 31,
    currency: "USD",
    rating: 4.7,
    reviewCount: 6890,
    badge: "Genius Deal",
    tagline: "Times Square, Broadway theaters, and Central Park tranquility",
    dealsUrl: buildHotelSearchUrl({ city: "New York", country: "United States" }),
  },
  {
    id: "dest-bali",
    name: "Bali",
    country: "Indonesia",
    region: "Asia",
    categories: ["Asia", "Beach & Sun", "Romantic"],
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-emerald-600 via-teal-700 to-slate-900",
    dealsCount: 1650,
    startingPrice: 45,
    originalPrice: 70,
    discountPercent: 35,
    currency: "USD",
    rating: 4.9,
    reviewCount: 4560,
    badge: "Best Value",
    tagline: "Pristine beaches, lush volcanic landscapes, and tranquil retreats",
    dealsUrl: buildHotelSearchUrl({ city: "Bali", country: "Indonesia" }),
  },
  {
    id: "dest-london",
    name: "London",
    country: "United Kingdom",
    region: "Europe",
    categories: ["Europe", "City Breaks"],
    image:
      "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-slate-700 via-blue-900 to-indigo-950",
    dealsCount: 1980,
    startingPrice: 99,
    originalPrice: 140,
    discountPercent: 29,
    currency: "USD",
    rating: 4.7,
    reviewCount: 5740,
    badge: "Genius Deal",
    tagline: "Historic palaces, West End shows, and iconic royal landmarks",
    dealsUrl: buildHotelSearchUrl({ city: "London", country: "United Kingdom" }),
  },
  {
    id: "dest-dubai",
    name: "Dubai",
    country: "United Arab Emirates",
    region: "Asia",
    categories: ["Asia", "City Breaks", "Beach & Sun"],
    image:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-amber-500 via-yellow-600 to-slate-900",
    dealsCount: 1410,
    startingPrice: 110,
    originalPrice: 160,
    discountPercent: 31,
    currency: "USD",
    rating: 4.8,
    reviewCount: 4180,
    badge: "Luxury Deals",
    tagline: "Burj Khalifa, opulent shopping, desert safaris, and beach clubs",
    dealsUrl: buildHotelSearchUrl({ city: "Dubai", country: "United Arab Emirates" }),
  },
  {
    id: "dest-barcelona",
    name: "Barcelona",
    country: "Spain",
    region: "Europe",
    categories: ["Europe", "City Breaks", "Beach & Sun"],
    image:
      "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-orange-600 via-rose-700 to-slate-900",
    dealsCount: 1220,
    startingPrice: 72,
    originalPrice: 105,
    discountPercent: 31,
    currency: "USD",
    rating: 4.8,
    reviewCount: 3950,
    badge: "Top Pick",
    tagline: "Gaudi masterpieces, Mediterranean beachfront, and tapas culture",
    dealsUrl: buildHotelSearchUrl({ city: "Barcelona", country: "Spain" }),
  },
];

const CATEGORIES = [
  "All",
  "Europe",
  "Asia",
  "Americas",
  "Beach & Sun",
  "City Breaks",
];

export function PopularDestinationsGrid() {
  const [destinations, setDestinations] = useState(INITIAL_DESTINATIONS);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDestinationDeals, setSelectedDestinationDeals] =
    useState(null);
  const [isLoadingDeals, setIsLoadingDeals] = useState(false);

  // Fetch destinations from backend route
  useEffect(() => {
    let isSubscribed = true;

    async function fetchDestinations() {
      setIsLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (activeCategory !== "All") {
          queryParams.set("category", activeCategory);
        }
        if (searchTerm.trim()) {
          queryParams.set("search", searchTerm.trim());
        }

        const res = await fetch(
          `/api/destinations/popular?${queryParams.toString()}`,
        );
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.data) && isSubscribed) {
            setDestinations(json.data);
          }
        }
      } catch (err) {
        console.warn("Using offline destination data:", err?.message);
      } finally {
        if (isSubscribed) {
          setIsLoading(false);
        }
      }
    }

    const timer = setTimeout(() => {
      fetchDestinations();
    }, 200);

    return () => {
      isSubscribed = false;
      clearTimeout(timer);
    };
  }, [activeCategory, searchTerm]);

  // Quick deal preview modal opener
  const handleQuickDealsPreview = async (destination) => {
    setIsLoadingDeals(true);
    setSelectedDestinationDeals({
      destination: destination.name,
      country: destination.country,
      dealsUrl: buildHotelSearchUrl({
        city: destination.name,
        country: destination.country,
      }),
      items: [],
    });

    try {
      const res = await fetch(
        `/api/destinations/deals?destination=${encodeURIComponent(destination.name)}`,
      );
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setSelectedDestinationDeals({
            destination: destination.name,
            country: destination.country,
            dealsUrl: buildHotelSearchUrl({
              city: destination.name,
              country: destination.country,
            }),
            items: data.deals || [],
          });
        }
      }
    } catch (e) {
      console.warn("Could not load preview deals:", e?.message);
    } finally {
      setIsLoadingDeals(false);
    }
  };

  return (
    <section className="relative my-10 md:my-16" id="popular-destinations">
      {/* Section Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#e7f1fc] text-[#006ce4] mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Featured Travel Hotspots</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Popular Destinations
          </h2>
          <p className="mt-1 text-sm sm:text-base text-slate-600">
            Explore top-rated getaways with exclusive Genius savings and
            hand-picked low rates
          </p>
        </div>

        {/* Real-time search filter input */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search destination..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#006ce4] focus:border-[#006ce4] transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Pills Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
        {CATEGORIES.map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-full transition-all whitespace-nowrap cursor-pointer border ${
                isActive
                  ? "bg-[#003580] text-white border-[#003580] shadow-sm font-semibold"
                  : "bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Grid Container */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {isLoading
          ? Array.from({ length: 8 }).map((_, index) => (
              <DestinationCardSkeleton key={index} />
            ))
          : destinations.map((destination) => (
              <DestinationCard
                key={destination.id}
                destination={destination}
                onQuickPreview={() => handleQuickDealsPreview(destination)}
              />
            ))}
      </div>

      {/* Empty State */}
      {!isLoading && destinations.length === 0 && (
        <div className="text-center py-12 px-4 bg-white rounded-xl border border-slate-200">
          <Compass className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">
            No destinations found
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Try adjusting your search query or selecting a different category.
          </p>
          <button
            onClick={() => {
              setActiveCategory("All");
              setSearchTerm("");
            }}
            className="mt-4 px-4 py-2 bg-[#006ce4] text-white text-sm font-medium rounded-lg hover:bg-[#0057b8] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Quick Deals Preview Modal */}
      {selectedDestinationDeals && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSelectedDestinationDeals(null)}
        >
          <div
            className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-[#003580] text-white px-6 py-5 flex items-center justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider text-white/80 font-medium">
                  Exclusive Deals Preview
                </span>
                <h3 className="text-xl font-bold flex items-center gap-2 mt-0.5">
                  <MapPin className="h-5 w-5 text-amber-400" />
                  {selectedDestinationDeals.destination},{" "}
                  {selectedDestinationDeals.country}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDestinationDeals(null)}
                className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-4">
              {isLoadingDeals ? (
                <div className="py-8 text-center text-slate-500 space-y-3">
                  <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[#006ce4] border-t-transparent" />
                  <p className="text-sm">Fetching active deals...</p>
                </div>
              ) : selectedDestinationDeals.items.length > 0 ? (
                <div className="space-y-3">
                  {selectedDestinationDeals.items.map((deal) => (
                    <div
                      key={deal.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-[#006ce4] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-[#006ce4]">
                            {deal.dealType || "Genius Deal"}
                          </span>
                          <span className="text-xs text-emerald-600 font-medium flex items-center gap-0.5">
                            <ShieldCheck className="h-3.5 w-3.5" /> Free
                            Cancellation
                          </span>
                        </div>
                        <h4 className="font-semibold text-slate-900 text-sm">
                          {deal.name}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <span className="px-1.5 py-0.5 rounded bg-[#003580] text-white font-bold text-[10px]">
                            {deal.rating}
                          </span>
                          <span>{deal.ratingText}</span>
                        </div>
                      </div>

                      <div className="sm:text-right shrink-0">
                        <span className="text-xs text-slate-400 line-through block">
                          ${deal.originalPrice}
                        </span>
                        <div className="text-lg font-bold text-slate-900">
                          ${deal.price}
                          <span className="text-xs font-normal text-slate-500">
                            {" "}
                            /night
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-600 py-4 text-center">
                  Search all stays in {selectedDestinationDeals.destination} for
                  live rates and special promotional packages.
                </p>
              )}
            </div>

            {/* Modal Footer CTA */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Lock in low prices before rates change
              </span>
              <Link
                href={selectedDestinationDeals.dealsUrl}
                className="inline-flex items-center gap-2 bg-[#006ce4] hover:bg-[#0057b8] text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all shadow-sm"
              >
                <span>View All Deals</span>
                <ExternalLink className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * Individual Popular Destination Card Component
 * Meets all criteria: displays destination name, image placeholder, and 'View Deals' button
 */
function DestinationCard({ destination, onQuickPreview }) {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div className="group flex flex-col bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden">
      {/* Visual Image / Image Placeholder Container */}
      <div className="relative aspect-4/3 w-full bg-slate-100 overflow-hidden">
        {/* Placeholder Graphic / Texture Background (Always rendered behind image as placeholder) */}
        <div
          className={`absolute inset-0 bg-gradient-to-br ${
            destination.fallbackGradient ||
            "from-blue-600 via-indigo-800 to-slate-900"
          } flex flex-col items-center justify-center p-6 text-white text-center transition-opacity duration-300 ${
            imageLoaded && !imageError ? "opacity-0" : "opacity-100"
          }`}
        >
          {/* Decorative SVG Pattern */}
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

          <div className="relative z-10 flex flex-col items-center">
            <div className="h-12 w-12 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center mb-2 shadow-inner">
              {destination.categories?.includes("Beach & Sun") ? (
                <Palmtree className="h-6 w-6 text-white" />
              ) : (
                <Building2 className="h-6 w-6 text-white" />
              )}
            </div>
            <span className="font-bold text-lg tracking-wide text-white drop-shadow-xs">
              {destination.name}
            </span>
            <span className="text-xs text-white/80 font-medium">
              {destination.country}
            </span>
            <span className="mt-2 text-[10px] font-semibold bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full text-white">
              {destination.dealsCount}+ Stays
            </span>
          </div>
        </div>

        {/* Real Image with next/image */}
        {!imageError && destination.image && (
          <Image
            src={destination.image}
            alt={`${destination.name}, ${destination.country}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            referrerPolicy="no-referrer"
            className={`object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
          />
        )}

        {/* Dark subtle gradient overlay on bottom of image for readability */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-none z-10">
          {destination.badge && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-md bg-[#003580] text-white shadow-md">
              <Sparkles className="h-3 w-3 text-amber-400" />
              {destination.badge}
            </span>
          )}
          {destination.discountPercent && (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold px-2 py-1 rounded-md bg-[#df1818] text-white shadow-md ml-auto">
              <Percent className="h-3 w-3" />
              {destination.discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Quick Preview Deals Pill (Action overlay) */}
        <button
          onClick={onQuickPreview}
          className="absolute bottom-2.5 right-2.5 z-10 text-[11px] font-semibold bg-white/90 hover:bg-white text-slate-800 px-2.5 py-1 rounded-md shadow-md backdrop-blur-xs flex items-center gap-1 transition-all opacity-90 hover:opacity-100 hover:scale-105"
        >
          <Tag className="h-3 w-3 text-[#006ce4]" />
          <span>Peek Deals</span>
        </button>
      </div>

      {/* Card Content Details */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Destination Name & Rating Row */}
          <div className="flex items-start justify-between gap-2 mb-1">
            <div>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#006ce4] transition-colors leading-tight">
                {destination.name}
              </h3>
              <p className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>
                  {destination.country} • {destination.region}
                </span>
              </p>
            </div>

            {/* Rating Badge */}
            {destination.rating && (
              <div className="flex items-center gap-1 bg-[#003580] text-white px-2 py-1 rounded-md font-bold text-xs shrink-0 shadow-2xs">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span>{destination.rating}</span>
              </div>
            )}
          </div>

          {/* Tagline / Highlights */}
          {destination.tagline && (
            <p className="text-xs text-slate-600 line-clamp-2 mt-2 leading-relaxed">
              {destination.tagline}
            </p>
          )}

          {/* Properties & Deals availability indicator */}
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">
              {destination.dealsCount?.toLocaleString() || "1,200+"}
            </span>
            <span>properties available</span>
          </div>
        </div>

        {/* Pricing & "View Deals" Button Section */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-slate-500">Deals from</span>
            <div className="text-right">
              {destination.originalPrice && (
                <span className="text-xs text-slate-400 line-through mr-1.5">
                  ${destination.originalPrice}
                </span>
              )}
              <span className="text-xl font-extrabold text-slate-900">
                ${destination.startingPrice}
              </span>
              <span className="text-xs text-slate-500 font-normal">
                {" "}
                / night
              </span>
            </div>
          </div>

          {/* Primary "View Deals" Button */}
          <Link
            href={destination.dealsUrl}
            className="w-full flex items-center justify-center gap-2 bg-[#006ce4] hover:bg-[#0057b8] active:bg-[#004899] text-white font-semibold text-sm py-2.5 px-4 rounded-xl shadow-xs hover:shadow-md transition-all duration-200 group/btn"
          >
            <span>View Deals</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton Card for pristine loading states
 */
function DestinationCardSkeleton() {
  return (
    <div className="flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
      <div className="aspect-4/3 w-full bg-slate-200" />
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="h-5 bg-slate-200 rounded-md w-3/4" />
          <div className="h-3.5 bg-slate-100 rounded-md w-1/2" />
          <div className="h-3 bg-slate-100 rounded-md w-full mt-3" />
        </div>
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="h-4 bg-slate-100 rounded-md w-1/3 ml-auto" />
          <div className="h-10 bg-slate-200 rounded-xl w-full" />
        </div>
      </div>
    </div>
  );
}
