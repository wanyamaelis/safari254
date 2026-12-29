import { HotelResultCard } from "@/components/pages/hotels.search/ui/HotelResultCard";

export function FavouriteHotelsSection({ favouriteHotels }) {
  if (favouriteHotels.length < 1) {
    return (
      <div className="rounded-lg border border-[#e7e7e7] bg-white px-6 py-16 text-center shadow-xs">
        <h2 className="text-lg font-bold text-[#003580]">
          No favourite stays yet
        </h2>
        <p className="mt-1 text-sm text-[#595959]">
          Tap the heart on any lodge or hotel to save it here for later.
        </p>
      </div>
    );
  }
  return (
    <div className={"mb-5 grid grid-cols-1 gap-[16px] sm:max-md:grid-cols-2"}>
      {favouriteHotels.map((hotel, i) => {
        return <HotelResultCard key={hotel._id} hotel={hotel} />;
      })}
    </div>
  );
}
