import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { FavouriteFlightListSection } from "@/components/pages/favourites/sections/FavouriteFlightListSection";
import { FavouriteHotelsSection } from "@/components/pages/favourites/sections/FavouriteHotelsSection";

export function FavouritesFlightAndPlacesTab({
  favouriteFlights = [],
  favouriteHotels = [],
}) {
  return (
    <Tabs defaultValue={"flights"} className={"w-full"}>
      <TabsList className="mb-6 flex h-auto w-full flex-col gap-1 rounded-lg border border-[#e7e7e7] bg-white p-1 shadow-xs sm:w-fit sm:flex-row">
        <TabsTrigger
          value="flights"
          className="h-auto rounded-md px-4 py-2 text-[#003580] data-[state=active]:bg-[#ebf3ff] data-[state=active]:text-[#006ce4]"
        >
          <div className="text-left">
            <p className="text-sm font-bold">Flights</p>
            <p className="text-xs font-medium opacity-70">
              {favouriteFlights.length} marked
            </p>
          </div>
        </TabsTrigger>
        <TabsTrigger
          value="hotels"
          className="h-auto rounded-md px-4 py-2 text-[#003580] data-[state=active]:bg-[#ebf3ff] data-[state=active]:text-[#006ce4]"
        >
          <div className="text-left">
            <p className="text-sm font-bold">Stays</p>
            <p className="text-xs font-medium opacity-70">
              {favouriteHotels.length} marked
            </p>
          </div>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="flights">
        <FavouriteFlightListSection favouriteFlights={favouriteFlights} />
      </TabsContent>
      <TabsContent value="hotels">
        <FavouriteHotelsSection favouriteHotels={favouriteHotels} />
      </TabsContent>
    </Tabs>
  );
}
