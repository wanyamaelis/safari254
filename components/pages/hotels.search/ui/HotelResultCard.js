import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import routes from "@/data/routes.json";
import { LikeButton } from "@/components/local-ui/likeButton";
import { hotelPriceCalculation } from "@/lib/helpers/hotels/priceCalculation";
import { formatCurrency } from "@/lib/utils";
import { MapPin, Check, ChevronRight, Sparkles } from "lucide-react";

export function HotelResultCard({
  hotel: {
    image = "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1170&auto=format&fit=crop",
    price = {},
    availableRoomsCount = 2,
    rating = 4.2,
    totalReviews = 371,
    ratingScale = "N/A",
    liked = false,
    name,
    address,
    amenities = [],
    slug,
    _id,
  },
  searchState,
}) {
  const breakdown = hotelPriceCalculation(price, 1);

  const discountPercentage = breakdown.discountPercentage;
  const totalDiscount = +breakdown.discount;
  const totalExcludindDiscount = +breakdown.totalBeforeDiscount;
  const totalIncludinhDiscount = +breakdown.discountedTotalPerPassenger;

  const hasRating =
    typeof rating === "number" && Number.isFinite(rating) && totalReviews > 0;

  // Booking.com 10-point scale conversion e.g. 4.2 -> 8.4
  const bookingScore = hasRating ? (rating > 5 ? rating : rating * 2) : null;
  const scoreLabel = !hasRating
    ? "New"
    : bookingScore >= 9.0
    ? "Superb"
    : bookingScore >= 8.5
    ? "Very Good"
    : bookingScore >= 8.0
    ? "Fabulous"
    : "Good";

  return (
    <div className="group rounded-lg border border-gray-200 bg-white p-4 shadow-xs hover:border-gray-300 hover:shadow-md transition-all flex flex-col md:flex-row gap-4 relative">
      {/* Hotel Image Container */}
      <div className="relative w-full md:w-[240px] lg:w-[260px] h-[200px] md:h-auto min-h-[190px] rounded-lg overflow-hidden shrink-0 bg-gray-100">
        <Image
          src={image}
          alt={name}
          fill
          sizes="(max-width: 768px) 100vw, 260px"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {/* Floating Like/Bookmark Button */}
        <div className="absolute top-2.5 right-2.5 z-10">
          <div className="bg-white/90 backdrop-blur-xs rounded-full p-1 shadow-xs hover:bg-white transition-colors">
            <LikeButton
              isBookmarked={liked}
              keys={{ hotelId: _id }}
              flightOrHotel={"hotel"}
            />
          </div>
        </div>

        {/* Safari Camp / Hotel Tag */}
        <span className="absolute bottom-2.5 left-2.5 rounded-[4px] bg-[#003580] px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
          Safari Stay
        </span>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col md:flex-row justify-between flex-1 gap-4">
        {/* Middle Column: Property info & perks */}
        <div className="flex-1 space-y-2">
          {/* Title */}
          <div>
            <Link
              target="_blank"
              href={`${routes.hotels.path}/${encodeURIComponent(slug)}`}
              className="text-lg md:text-xl font-bold text-[#006ce4] hover:text-[#003580] hover:underline transition-colors line-clamp-2"
            >
              {name}
            </Link>

            {/* Location */}
            <div className="flex items-center gap-1 text-xs text-[#595959] mt-1">
              <MapPin className="h-3.5 w-3.5 text-[#006ce4] shrink-0" />
              <span className="line-clamp-1">{address}</span>
              <span className="text-[#006ce4] font-semibold hover:underline shrink-0">
                · Show on map
              </span>
            </div>
          </div>

          {/* Key Amenities */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {amenities.slice(0, 4).map((amenity) => (
              <span
                key={amenity}
                className="rounded-[4px] bg-gray-100 text-gray-700 px-2 py-0.5 text-[11px] font-medium"
              >
                {amenity}
              </span>
            ))}
          </div>

          {/* Booking.com Perks / Guarantees */}
          <div className="space-y-1 pt-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#008009]">
              <Check className="h-3.5 w-3.5 shrink-0 stroke-[3]" />
              <span>Free cancellation</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#008009]">
              <Check className="h-3.5 w-3.5 shrink-0" />
              <span>No prepayment needed – pay at the lodge</span>
            </div>

            {availableRoomsCount > 0 && availableRoomsCount <= 5 && (
              <p className="text-xs font-bold text-[#d4111e] pt-1">
                Only {availableRoomsCount} rooms left at this price on our site
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Score & Price block */}
        <div className="flex flex-col justify-between items-end shrink-0 md:min-w-[190px] pt-2 md:pt-0 border-t md:border-t-0 border-gray-100">
          {/* Review Score badge in Booking.com format */}
          <div className="flex items-center gap-2">
            <div className="text-right">
              <span className="text-sm font-bold text-[#1a1a1a] block leading-tight">
                {scoreLabel}
              </span>
              <span className="text-xs text-[#595959]">
                {totalReviews > 0 ? `${totalReviews} reviews` : "No reviews yet"}
              </span>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-[4px] rounded-br-none bg-[#003580] text-xs font-black text-white shrink-0">
              {hasRating ? bookingScore.toFixed(1) : "—"}
            </span>
          </div>

          {/* Pricing Section */}
          <div className="mt-4 md:mt-auto text-right w-full">
            <span className="text-xs text-[#595959] block">per night</span>

            {totalDiscount > 0 ? (
              <div className="space-y-0.5">
                <div className="flex items-center justify-end gap-1.5">
                  {discountPercentage && (
                    <span className="rounded-[3px] bg-[#008009] px-1.5 py-0.5 text-[11px] font-bold text-white">
                      {discountPercentage}% OFF
                    </span>
                  )}
                  <span className="text-xs text-[#595959] line-through">
                    {formatCurrency(totalExcludindDiscount)}
                  </span>
                </div>
                <div className="text-2xl font-black text-[#1a1a1a]">
                  {formatCurrency(totalIncludinhDiscount)}
                </div>
              </div>
            ) : (
              <div className="text-2xl font-black text-[#1a1a1a]">
                {formatCurrency(totalExcludindDiscount)}
              </div>
            )}

            <span className="text-[11px] text-[#595959] block">
              Includes taxes & charges
            </span>

            {/* CTA Button */}
            <div className="mt-3">
              <Button asChild className="w-full bg-[#006ce4] hover:bg-[#0057b8] text-white font-bold rounded-[4px] text-sm h-10 px-4 shadow-xs">
                <Link target="_blank" href={`${routes.hotels.path}/${encodeURIComponent(slug)}`} className="inline-flex items-center justify-center gap-1">
                  <span>See availability</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
