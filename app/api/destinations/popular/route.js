import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/db/utilsDB";
import dataModels from "@/lib/db/models";

export const dynamic = "force-dynamic";

// Curated high-fidelity popular global travel destinations
const POPULAR_DESTINATIONS = [
  {
    id: "dest-paris",
    name: "Paris",
    country: "France",
    region: "Europe",
    categories: ["Europe", "City Breaks", "Romantic"],
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-blue-700 via-indigo-800 to-slate-900",
    icon: "landmark",
    dealsCount: 1420,
    startingPrice: 89,
    originalPrice: 125,
    discountPercent: 28,
    currency: "USD",
    rating: 4.8,
    reviewCount: 4210,
    badge: "Genius Deal",
    tagline: "Eiffel Tower, world-class art, and romantic cafe terraces",
    popularHighlights: ["Eiffel Tower", "Louvre Museum", "Montmartre"],
  },
  {
    id: "dest-tokyo",
    name: "Tokyo",
    country: "Japan",
    region: "Asia",
    categories: ["Asia", "City Breaks"],
    image: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-rose-600 via-purple-700 to-indigo-900",
    icon: "tower",
    dealsCount: 1890,
    startingPrice: 75,
    originalPrice: 110,
    discountPercent: 31,
    currency: "USD",
    rating: 4.9,
    reviewCount: 5120,
    badge: "Trending",
    tagline: "Futuristic skyscrapers, historic temples, and exquisite cuisine",
    popularHighlights: ["Shibuya Crossing", "Senso-ji", "Shinjuku"],
  },
  {
    id: "dest-rome",
    name: "Rome",
    country: "Italy",
    region: "Europe",
    categories: ["Europe", "City Breaks", "Romantic"],
    image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-amber-600 via-orange-700 to-stone-900",
    icon: "colosseum",
    dealsCount: 1150,
    startingPrice: 68,
    originalPrice: 95,
    discountPercent: 28,
    currency: "USD",
    rating: 4.8,
    reviewCount: 3840,
    badge: "Top Rated",
    tagline: "Ancient wonders, Renaissance piazzas, and authentic pasta",
    popularHighlights: ["Colosseum", "Trevi Fountain", "Vatican City"],
  },
  {
    id: "dest-new-york",
    name: "New York",
    country: "United States",
    region: "Americas",
    categories: ["Americas", "City Breaks"],
    image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-cyan-700 via-blue-800 to-slate-900",
    icon: "skyline",
    dealsCount: 2340,
    startingPrice: 120,
    originalPrice: 175,
    discountPercent: 31,
    currency: "USD",
    rating: 4.7,
    reviewCount: 6890,
    badge: "Genius Deal",
    tagline: "Times Square, Broadway theaters, and Central Park tranquility",
    popularHighlights: ["Central Park", "Times Square", "Empire State"],
  },
  {
    id: "dest-bali",
    name: "Bali",
    country: "Indonesia",
    region: "Asia",
    categories: ["Asia", "Beach & Sun", "Romantic"],
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-emerald-600 via-teal-700 to-slate-900",
    icon: "beach",
    dealsCount: 1650,
    startingPrice: 45,
    originalPrice: 70,
    discountPercent: 35,
    currency: "USD",
    rating: 4.9,
    reviewCount: 4560,
    badge: "Best Value",
    tagline: "Pristine beaches, lush volcanic landscapes, and tranquil retreats",
    popularHighlights: ["Ubud Rice Terraces", "Seminyak Beach", "Uluwatu"],
  },
  {
    id: "dest-london",
    name: "London",
    country: "United Kingdom",
    region: "Europe",
    categories: ["Europe", "City Breaks"],
    image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-slate-700 via-blue-900 to-indigo-950",
    icon: "clock",
    dealsCount: 1980,
    startingPrice: 99,
    originalPrice: 140,
    discountPercent: 29,
    currency: "USD",
    rating: 4.7,
    reviewCount: 5740,
    badge: "Genius Deal",
    tagline: "Historic palaces, West End shows, and iconic royal landmarks",
    popularHighlights: ["Big Ben", "Tower Bridge", "British Museum"],
  },
  {
    id: "dest-dubai",
    name: "Dubai",
    country: "United Arab Emirates",
    region: "Asia",
    categories: ["Asia", "City Breaks", "Beach & Sun"],
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-amber-500 via-yellow-600 to-slate-900",
    icon: "burj",
    dealsCount: 1410,
    startingPrice: 110,
    originalPrice: 160,
    discountPercent: 31,
    currency: "USD",
    rating: 4.8,
    reviewCount: 4180,
    badge: "Luxury Deals",
    tagline: "Burj Khalifa, opulent shopping, desert safaris, and beach clubs",
    popularHighlights: ["Burj Khalifa", "Palm Jumeirah", "Dubai Marina"],
  },
  {
    id: "dest-barcelona",
    name: "Barcelona",
    country: "Spain",
    region: "Europe",
    categories: ["Europe", "City Breaks", "Beach & Sun"],
    image: "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-orange-600 via-rose-700 to-slate-900",
    icon: "cathedral",
    dealsCount: 1220,
    startingPrice: 72,
    originalPrice: 105,
    discountPercent: 31,
    currency: "USD",
    rating: 4.8,
    reviewCount: 3950,
    badge: "Top Pick",
    tagline: "Gaudi masterpieces, Mediterranean beachfront, and tapas culture",
    popularHighlights: ["Sagrada Familia", "Park Guell", "Gothic Quarter"],
  },
  {
    id: "dest-cancun",
    name: "Cancun",
    country: "Mexico",
    region: "Americas",
    categories: ["Americas", "Beach & Sun"],
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-teal-500 via-cyan-600 to-blue-900",
    icon: "beach",
    dealsCount: 980,
    startingPrice: 65,
    originalPrice: 95,
    discountPercent: 31,
    currency: "USD",
    rating: 4.7,
    reviewCount: 2980,
    badge: "All-Inclusive",
    tagline: "Turquoise Caribbean waters, Mayan ruins, and beachside luxury",
    popularHighlights: ["Hotel Zone", "Isla Mujeres", "Chichen Itza"],
  },
  {
    id: "dest-amsterdam",
    name: "Amsterdam",
    country: "Netherlands",
    region: "Europe",
    categories: ["Europe", "City Breaks"],
    image: "https://images.unsplash.com/photo-1512470876302-972faa2aa9a4?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-sky-600 via-indigo-700 to-slate-900",
    icon: "canal",
    dealsCount: 890,
    startingPrice: 85,
    originalPrice: 118,
    discountPercent: 27,
    currency: "USD",
    rating: 4.8,
    reviewCount: 3410,
    badge: "Genius Deal",
    tagline: "Romantic canal rings, historic townhouses, and world-class museums",
    popularHighlights: ["Rijksmuseum", "Van Gogh Museum", "Jordaan"],
  },
  {
    id: "dest-santorini",
    name: "Santorini",
    country: "Greece",
    region: "Europe",
    categories: ["Europe", "Beach & Sun", "Romantic"],
    image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-blue-600 via-cyan-600 to-slate-900",
    icon: "island",
    dealsCount: 650,
    startingPrice: 95,
    originalPrice: 145,
    discountPercent: 34,
    currency: "USD",
    rating: 4.9,
    reviewCount: 3120,
    badge: "Romantic",
    tagline: "Dramatic volcanic calderas, iconic whitewashed villas, and sunsets",
    popularHighlights: ["Oia Sunset", "Fira", "Red Beach"],
  },
  {
    id: "dest-sydney",
    name: "Sydney",
    country: "Australia",
    region: "Oceania",
    categories: ["Oceania", "City Breaks", "Beach & Sun"],
    image: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=800&q=80",
    fallbackGradient: "from-cyan-600 via-blue-700 to-indigo-950",
    icon: "opera",
    dealsCount: 1120,
    startingPrice: 92,
    originalPrice: 130,
    discountPercent: 29,
    currency: "USD",
    rating: 4.8,
    reviewCount: 3670,
    badge: "Trending",
    tagline: "Iconic Opera House, Bondi beach vibes, and stunning natural harbour",
    popularHighlights: ["Sydney Opera House", "Harbour Bridge", "Bondi Beach"],
  },
];

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || "all";
    const search = searchParams.get("search")?.toLowerCase().trim() || "";
    const limit = parseInt(searchParams.get("limit") || "12", 10);

    let destinations = [...POPULAR_DESTINATIONS];

    // Attempt to enrich with live DB counts if connected
    try {
      const isConnected = await connectToDB();
      if (isConnected && dataModels.Hotel) {
        // Query hotel count for available cities
        const cityStats = await dataModels.Hotel.aggregate([
          {
            $group: {
              _id: "$address.city",
              count: { $sum: 1 },
              minPrice: { $min: "$price" },
            },
          },
        ]).exec();

        if (Array.isArray(cityStats) && cityStats.length > 0) {
          const statsMap = new Map();
          cityStats.forEach((item) => {
            if (item._id) {
              statsMap.set(item._id.toLowerCase(), item);
            }
          });

          destinations = destinations.map((dest) => {
            const liveData = statsMap.get(dest.name.toLowerCase());
            if (liveData) {
              return {
                ...dest,
                dealsCount: Math.max(dest.dealsCount, liveData.count * 10),
                startingPrice: liveData.minPrice || dest.startingPrice,
              };
            }
            return dest;
          });
        }
      }
    } catch (dbError) {
      // Gracefully continue with static enriched dataset
      console.warn("DB enrichment skipped, using standard dataset:", dbError?.message);
    }

    // Filter by Category
    if (category && category.toLowerCase() !== "all") {
      const catLower = category.toLowerCase();
      destinations = destinations.filter((dest) => {
        if (dest.region.toLowerCase() === catLower) return true;
        return dest.categories.some((c) => c.toLowerCase() === catLower);
      });
    }

    // Filter by Search Query
    if (search) {
      destinations = destinations.filter(
        (dest) =>
          dest.name.toLowerCase().includes(search) ||
          dest.country.toLowerCase().includes(search) ||
          dest.tagline.toLowerCase().includes(search),
      );
    }

    // Slice to limit
    const results = destinations.slice(0, limit).map((dest) => {
      const checkInDate = new Date();
      checkInDate.setDate(checkInDate.getDate() + 7);
      const checkOutDate = new Date();
      checkOutDate.setDate(checkOutDate.getDate() + 10);

      const params = new URLSearchParams({
        city: dest.name,
        country: dest.country,
        checkIn: checkInDate.getTime().toString(),
        checkOut: checkOutDate.getTime().toString(),
        rooms: "1",
        guests: "2",
      });

      return {
        ...dest,
        dealsUrl: `/hotels/search?${params.toString()}`,
        flightUrl: `/flights/search?destination=${encodeURIComponent(dest.name)}`,
      };
    });

    return NextResponse.json({
      success: true,
      total: results.length,
      availableCategories: [
        "All",
        "Europe",
        "Asia",
        "Americas",
        "Beach & Sun",
        "City Breaks",
        "Romantic",
      ],
      data: results,
    });
  } catch (error) {
    console.error("Error in /api/destinations/popular:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch popular destinations",
        error: error.message,
      },
      { status: 500 },
    );
  }
}
