"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Sparkles,
  ShieldCheck,
  Calendar,
  Eye,
  X,
  Camera,
  ArrowRight,
  Pause,
  Play,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { buildHotelSearchUrl } from "@/lib/helpers/hotels/buildHotelSearchUrl";

// Curated list of premier African safari destinations
const FEATURED_SAFARI_DESTINATIONS = [
  {
    id: "dest-maasai-mara",
    name: "Maasai Mara National Reserve",
    city: "Maasai Mara",
    country: "Kenya",
    region: "Narok County, East Africa",
    category: "Great Migration",
    badge: "Most Popular",
    image:
      "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&auto=format&fit=crop&q=80",
    rating: 9.9,
    ratingLabel: "Exceptional",
    reviewsCount: 742,
    startingPrice: 320,
    bestSeason: "Jul – Oct (Migration Peak)",
    tagline:
      "Home to the Great Migration, dramatic Mara River crossings, and Africa's densest lion prides.",
    highlights: [
      "Great Wildebeest Migration",
      "Hot Air Balloon Safari at Sunrise",
      "Maasai Cultural Village Visits",
      "Big Five Game Drives",
    ],
    verifiedLodges: 48,
  },
  {
    id: "dest-serengeti",
    name: "Serengeti National Park",
    city: "Serengeti",
    country: "Tanzania",
    region: "Mara & Simiyu, East Africa",
    category: "Great Migration",
    badge: "UNESCO Heritage",
    image:
      "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=1200&auto=format&fit=crop&q=80",
    rating: 9.8,
    ratingLabel: "Exceptional",
    reviewsCount: 684,
    startingPrice: 380,
    bestSeason: "Dec – Mar (Calving) & Jun – Oct",
    tagline:
      "Endless golden savanna horizons, predator-prey dramas, and legendary granite kopjes.",
    highlights: [
      "Endless Savanna Plains",
      "Cheetah & Leopard Tracking",
      "Luxury Tented Glamping",
      "Ngorongoro Crater Access",
    ],
    verifiedLodges: 62,
  },
  {
    id: "dest-kruger",
    name: "Greater Kruger & Sabi Sand",
    city: "Kruger",
    country: "South Africa",
    region: "Mpumalanga & Limpopo",
    category: "Big Five",
    badge: "Premier Luxury",
    image:
      "https://images.unsplash.com/photo-1534177616072-ef7dc120449d?w=1200&auto=format&fit=crop&q=80",
    rating: 9.7,
    ratingLabel: "Exceptional",
    reviewsCount: 590,
    startingPrice: 295,
    bestSeason: "May – Sep (Dry Wildlife Season)",
    tagline:
      "World-renowned private game reserves with intimate leopard sightings and 5-star treehouses.",
    highlights: [
      "Off-Road Open 4x4 Game Drives",
      "Private Bush Plunge Pools",
      "Nocturnal Night Trackers",
      "Gourmet Boma Dinners Under Stars",
    ],
    verifiedLodges: 75,
  },
  {
    id: "dest-okavango",
    name: "Okavango Delta Wilderness",
    city: "Okavango",
    country: "Botswana",
    region: "North-West District",
    category: "Waterways",
    badge: "Wild Sanctuary",
    image:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80",
    rating: 9.8,
    ratingLabel: "Exceptional",
    reviewsCount: 418,
    startingPrice: 460,
    bestSeason: "Jun – Oct (High Flood Season)",
    tagline:
      "Glide through pristine labyrinth waterways in wooden mokoro canoes past elephants and hippos.",
    highlights: [
      "Mokoro Dugout Canoe Expeditions",
      "Scenic Helicopter Bush Flights",
      "Wilderness Island Walking Safaris",
      "Chief's Island Predator Haven",
    ],
    verifiedLodges: 34,
  },
  {
    id: "dest-bwindi",
    name: "Bwindi Impenetrable Forest",
    city: "Bwindi",
    country: "Uganda",
    region: "Kanungu & Kisoro",
    category: "Primates",
    badge: "Rare Experience",
    image:
      "https://images.unsplash.com/photo-1551972251-12070d63502a?w=1200&auto=format&fit=crop&q=80",
    rating: 9.9,
    ratingLabel: "Exceptional",
    reviewsCount: 382,
    startingPrice: 510,
    bestSeason: "Jun – Aug & Dec – Feb",
    tagline:
      "Intimate, heart-stirring encounters with wild mountain gorilla families in ancient misty rainforests.",
    highlights: [
      "Mountain Gorilla Tracking Permits",
      "Lush Primeval Rainforest Canopy",
      "Batwa Cultural Heritage Encounters",
      "Eco-Luxury Rainforest Lodges",
    ],
    verifiedLodges: 28,
  },
  {
    id: "dest-amboseli",
    name: "Amboseli National Park",
    city: "Amboseli",
    country: "Kenya",
    region: "Kajiado County",
    category: "Big Five",
    badge: "Iconic Views",
    image:
      "https://images.unsplash.com/photo-1575550959106-5a7defe28b56?w=1200&auto=format&fit=crop&q=80",
    rating: 9.6,
    ratingLabel: "Wonderful",
    reviewsCount: 450,
    startingPrice: 270,
    bestSeason: "Jun – Oct & Jan – Feb",
    tagline:
      "Massive free-ranging elephant herds walking in front of snow-capped Mount Kilimanjaro.",
    highlights: [
      "Kilimanjaro Panoramic Backdrops",
      "Legendary Giant Tusker Elephants",
      "Observation Hill Sunset Overlook",
      "Enkongo Narok Wetland Birds",
    ],
    verifiedLodges: 39,
  },
  {
    id: "dest-ngorongoro",
    name: "Ngorongoro Conservation Area",
    city: "Ngorongoro",
    country: "Tanzania",
    region: "Arusha Region",
    category: "Big Five",
    badge: "World Wonder",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop&q=80",
    rating: 9.7,
    ratingLabel: "Exceptional",
    reviewsCount: 512,
    startingPrice: 360,
    bestSeason: "Year-Round Wildlife Viewing",
    tagline:
      "Descend into an ancient intact volcanic caldera teeming with 25,000 animals and endangered black rhinos.",
    highlights: [
      "Intact Volcanic Caldera Floor",
      "Critically Endangered Black Rhinos",
      "Lake Magadi Pink Flamingo Flocks",
      "Olduvai Gorge Cradle of Humankind",
    ],
    verifiedLodges: 31,
  },
  {
    id: "dest-chobe",
    name: "Chobe National Park",
    city: "Chobe",
    country: "Botswana",
    region: "Kasane, Northern Botswana",
    category: "Waterways",
    badge: "Elephant Capital",
    image:
      "https://images.unsplash.com/photo-1549366021-9f761d450615?w=1200&auto=format&fit=crop&q=80",
    rating: 9.5,
    ratingLabel: "Wonderful",
    reviewsCount: 395,
    startingPrice: 310,
    bestSeason: "May – Oct (Riverfront Peak)",
    tagline:
      "World's largest elephant concentrations and spectacular sunset game-viewing river cruises.",
    highlights: [
      "Chobe River Sunset Wildlife Boat Cruises",
      "120,000+ Kalahari Elephants",
      "Close Victoria Falls Proximity",
      "Lion Prides along Riverbanks",
    ],
    verifiedLodges: 36,
  },
];

const CATEGORIES = [
  "All Safaris",
  "Great Migration",
  "Big Five",
  "Waterways",
  "Primates",
];

export function HeroSafariCarousel({ className }) {
  const [activeCategory, setActiveCategory] = useState("All Safaris");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState([]);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [previewDestination, setPreviewDestination] = useState(null);

  const filteredDestinations =
    activeCategory === "All Safaris"
      ? FEATURED_SAFARI_DESTINATIONS
      : FEATURED_SAFARI_DESTINATIONS.filter(
          (d) => d.category === activeCategory,
        );

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    slidesToScroll: 1,
    containScroll: "trimSnaps",
    duration: 35,
    dragFree: false,
    skipSnaps: false,
  });

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect, filteredDestinations]);

  // Autoplay with pause on hover/touch
  useEffect(() => {
    if (!emblaApi || !isPlaying || isHovered) return;

    const timer = setInterval(() => {
      emblaApi.scrollNext();
    }, 4500);

    return () => clearInterval(timer);
  }, [emblaApi, isPlaying, isHovered]);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index) => {
      if (emblaApi) emblaApi.scrollTo(index);
    },
    [emblaApi],
  );

  return (
    <div
      className={cn("w-full relative", className)}
      aria-label="Featured Safari Destinations Carousel"
    >
      {/* Section Header with Booking.com styling */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#febb02] text-[#1a1a1a] mb-2 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 fill-current" />
            <span>Featured Safari Destinations</span>
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-[#1a1a1a]">
            Trending Wildlife Reserves & Safari Lodges
          </h2>
          <p className="text-xs sm:text-sm text-[#595959] mt-1 max-w-2xl">
            Swipe or use arrows to discover Africa&apos;s most iconic safari destinations, verified camps, and seasonal wildlife migrations.
          </p>
        </div>

        {/* Controls: Play/Pause + Carousel Navigation Arrows */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-label={isPlaying ? "Pause autoplay" : "Start autoplay"}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors shadow-2xs cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 text-[#006ce4]" />
                <span className="hidden sm:inline">Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-[#008009] fill-current" />
                <span className="hidden sm:inline">Play</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={scrollPrev}
              disabled={!canScrollPrev}
              aria-label="Previous destination"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-800 shadow-xs hover:bg-[#f0f6fd] hover:border-[#006ce4] hover:text-[#006ce4] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer active:scale-95"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={scrollNext}
              disabled={!canScrollNext}
              aria-label="Next destination"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-800 shadow-xs hover:bg-[#f0f6fd] hover:border-[#006ce4] hover:text-[#006ce4] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer active:scale-95"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Pills Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4 scrollbar-none">
        {CATEGORIES.map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              onClick={() => {
                setActiveCategory(category);
                if (emblaApi) emblaApi.scrollTo(0);
              }}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap border cursor-pointer",
                isActive
                  ? "bg-[#003580] text-white border-[#003580] shadow-xs"
                  : "bg-white text-gray-700 border-gray-200 hover:border-gray-300 hover:bg-gray-50",
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Touch-Friendly Embla Carousel Viewport */}
      <div
        ref={emblaRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={() => setIsHovered(true)}
        onTouchEnd={() => setIsHovered(false)}
        className="overflow-hidden rounded-xl cursor-grab active:cursor-grabbing select-none"
        style={{ touchAction: "pan-y" }}
      >
        <div className="flex -ml-4 py-1">
          {filteredDestinations.map((dest, idx) => {
            const checkInDate = new Date();
            checkInDate.setDate(checkInDate.getDate() + 14);
            const checkOutDate = new Date();
            checkOutDate.setDate(checkOutDate.getDate() + 18);

            const searchUrl = buildHotelSearchUrl({
              city: dest.city,
              country: dest.country,
              checkIn: checkInDate,
              checkOut: checkOutDate,
              rooms: 1,
              guests: 2,
            });

            return (
              <div
                key={dest.id}
                className="min-w-0 shrink-0 grow-0 pl-4 basis-[86%] sm:basis-[60%] md:basis-[48%] lg:basis-[33.33%] xl:basis-[25%]"
              >
                <div className="group relative flex flex-col h-full bg-white rounded-xl border border-gray-200 shadow-xs hover:shadow-lg hover:border-gray-300 transition-all duration-300 overflow-hidden">
                  {/* Destination Image Box */}
                  <div className="relative aspect-16/10 w-full bg-gray-100 overflow-hidden">
                    <Image
                      src={dest.image}
                      alt={`${dest.name}, ${dest.country}`}
                      fill
                      sizes="(max-width: 640px) 86vw, (max-width: 1024px) 48vw, 25vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                      priority={idx < 2}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/30 pointer-events-none" />

                    {/* Top Badges */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none z-10">
                      <span className="rounded-[4px] bg-[#003580] px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
                        {dest.badge}
                      </span>

                      <span className="rounded-[4px] bg-black/60 backdrop-blur-xs px-2 py-0.5 text-[11px] font-semibold text-white flex items-center gap-1">
                        <Camera className="h-3 w-3 text-[#febb02]" />
                        <span>{dest.verifiedLodges} Stays</span>
                      </span>
                    </div>

                    {/* Region / Country over image */}
                    <div className="absolute bottom-2.5 left-3 right-3 text-white z-10 pointer-events-none">
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-white/95 drop-shadow-xs">
                        <MapPin className="h-3.5 w-3.5 text-[#febb02] shrink-0" />
                        <span className="truncate">{dest.region}</span>
                      </span>
                    </div>
                  </div>

                  {/* Card Content Area */}
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      {/* Title */}
                      <h3 className="text-base font-bold text-[#1a1a1a] group-hover:text-[#006ce4] transition-colors line-clamp-1">
                        {dest.name}
                      </h3>

                      {/* Best Season */}
                      <div className="flex items-center gap-1.5 text-xs text-[#595959] mt-1">
                        <Calendar className="h-3.5 w-3.5 text-[#006ce4] shrink-0" />
                        <span className="truncate">{dest.bestSeason}</span>
                      </div>

                      {/* Tagline */}
                      <p className="text-xs text-[#4a4a4a] line-clamp-2 mt-2 leading-relaxed">
                        {dest.tagline}
                      </p>

                      {/* Highlights */}
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {dest.highlights.slice(0, 2).map((highlight, hIdx) => (
                          <span
                            key={hIdx}
                            className="text-[10px] font-medium bg-gray-100 text-gray-700 px-2 py-0.5 rounded-[3px] truncate max-w-[190px]"
                          >
                            • {highlight}
                          </span>
                        ))}
                      </div>

                      {/* Free Cancellation Booking Benefit */}
                      <div className="mt-2.5 flex items-center gap-1 text-xs font-semibold text-[#008009]">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                        <span>Free cancellation available</span>
                      </div>
                    </div>

                    {/* Card Footer: Rating + Starting Price + Actions */}
                    <div className="pt-3 border-t border-gray-100">
                      <div className="flex items-center justify-between mb-3">
                        {/* Booking.com Rating Score Badge */}
                        <div className="flex items-center gap-2">
                          <span className="flex items-center justify-center rounded-[4px] rounded-br-none bg-[#003580] px-1.5 py-0.5 text-xs font-bold text-white shadow-2xs">
                            {dest.rating.toFixed(1)}
                          </span>
                          <div className="text-[11px] leading-tight">
                            <span className="font-bold text-[#1a1a1a] block">
                              {dest.ratingLabel}
                            </span>
                            <span className="text-[#595959]">
                              {dest.reviewsCount} reviews
                            </span>
                          </div>
                        </div>

                        {/* Starting Price */}
                        <div className="text-right">
                          <span className="block text-[10px] text-[#595959]">
                            From
                          </span>
                          <span className="text-base font-extrabold text-[#1a1a1a]">
                            ${dest.startingPrice}
                          </span>
                          <span className="text-[10px] text-[#595959] font-normal">
                            {" "}
                            /night
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => setPreviewDestination(dest)}
                          className="flex items-center justify-center gap-1 rounded-[4px] border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold py-2 transition-colors cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 text-gray-500" />
                          <span>Quick Peek</span>
                        </button>

                        <Link
                          href={searchUrl}
                          className="flex items-center justify-center gap-1 rounded-[4px] bg-[#006ce4] hover:bg-[#0057b8] text-white text-xs font-bold py-2 transition-colors shadow-2xs group/btn"
                        >
                          <span>Explore</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Carousel Pagination Dots / Indicators */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {scrollSnaps.map((_, index) => {
            const isActive = index === selectedIndex;
            return (
              <button
                key={index}
                onClick={() => scrollTo(index)}
                aria-label={`Go to slide ${index + 1}`}
                className={cn(
                  "h-2 rounded-full transition-all duration-300 cursor-pointer",
                  isActive
                    ? "w-6 bg-[#006ce4]"
                    : "w-2 bg-gray-300 hover:bg-gray-400",
                )}
              />
            );
          })}
        </div>

        {/* Swipe cue for mobile */}
        <div className="text-xs text-gray-500 font-medium sm:hidden flex items-center gap-1">
          <span>Swipe for more</span>
          <ChevronRight className="h-3.5 w-3.5 animate-pulse text-[#006ce4]" />
        </div>

        <div className="hidden sm:block text-xs text-gray-500 font-medium">
          Showing destination {selectedIndex + 1} of{" "}
          {filteredDestinations.length}
        </div>
      </div>

      {/* Quick Peek Safari Destination Modal */}
      {previewDestination && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setPreviewDestination(null)}
        >
          <div
            className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header Image */}
            <div className="relative h-52 w-full bg-gray-900">
              <Image
                src={previewDestination.image}
                alt={previewDestination.name}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/30" />

              <button
                onClick={() => setPreviewDestination(null)}
                aria-label="Close modal"
                className="absolute top-3 right-3 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="absolute bottom-3 left-4 right-4 text-white">
                <span className="text-[11px] font-bold bg-[#febb02] text-[#1a1a1a] px-2 py-0.5 rounded-[3px] uppercase tracking-wider">
                  {previewDestination.category}
                </span>
                <h3 className="text-xl font-bold mt-1 text-white">
                  {previewDestination.name}
                </h3>
                <p className="text-xs text-white/80 flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3 w-3 text-[#febb02]" />
                  <span>
                    {previewDestination.region}, {previewDestination.country}
                  </span>
                </p>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-4">
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Overview
                </h4>
                <p className="text-sm text-gray-700 mt-1 leading-relaxed">
                  {previewDestination.tagline}
                </p>
              </div>

              {/* Best Season */}
              <div className="p-3 rounded-lg bg-[#f0f6fd] border border-blue-100 flex items-center gap-3">
                <Calendar className="h-5 w-5 text-[#006ce4] shrink-0" />
                <div className="text-xs">
                  <span className="font-bold text-[#003580] block">
                    Recommended Travel Season
                  </span>
                  <span className="text-gray-600">
                    {previewDestination.bestSeason}
                  </span>
                </div>
              </div>

              {/* Highlights List */}
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Safari Highlights & Activities
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {previewDestination.highlights.map((h, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2 text-xs text-gray-700"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#008009] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing & Rating Callout */}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex items-center justify-center rounded-[4px] bg-[#003580] px-2 py-1 text-sm font-bold text-white">
                    {previewDestination.rating}
                  </span>
                  <div className="text-xs">
                    <span className="font-bold text-gray-900 block">
                      {previewDestination.ratingLabel}
                    </span>
                    <span className="text-gray-500">
                      Based on {previewDestination.reviewsCount} verified stays
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs text-gray-500 block">
                    Lodges from
                  </span>
                  <span className="text-xl font-extrabold text-[#003580]">
                    ${previewDestination.startingPrice}
                  </span>
                  <span className="text-xs text-gray-500"> / night</span>
                </div>
              </div>
            </div>

            {/* Modal Footer CTA */}
            <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-end gap-3">
              <button
                onClick={() => setPreviewDestination(null)}
                className="px-4 py-2 rounded-[4px] border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Close
              </button>
              <Link
                href={buildHotelSearchUrl({
                  city: previewDestination.city,
                  country: previewDestination.country,
                })}
                className="flex items-center gap-1.5 px-5 py-2 rounded-[4px] bg-[#006ce4] hover:bg-[#0057b8] text-white text-xs font-bold transition-colors shadow-xs"
              >
                <span>Search Stays in {previewDestination.city}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
