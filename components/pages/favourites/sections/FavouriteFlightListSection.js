import { FlightResultCard } from "@/components/pages/flights.search/ui/FlightResultCard";

export function FavouriteFlightListSection({ favouriteFlights }) {
  if (favouriteFlights.length < 1) {
    return (
      <div className="rounded-lg border border-[#e7e7e7] bg-white px-6 py-16 text-center shadow-xs">
        <h2 className="text-lg font-bold text-[#003580]">
          No favourite flights yet
        </h2>
        <p className="mt-1 text-sm text-[#595959]">
          Tap the heart on any flight to save it here for later.
        </p>
      </div>
    );
  }
  return (
    <div className={"mb-5 grid grid-cols-1 gap-[16px]"}>
      {favouriteFlights.map((flight, i) => {
        return (
          <FlightResultCard
            key={flight._id}
            data={flight}
            searchState={flight.searchState}
            metaData={flight.metaData}
          />
        );
      })}
    </div>
  );
}
