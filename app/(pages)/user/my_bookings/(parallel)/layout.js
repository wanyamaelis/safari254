import { BreadcrumbUI } from "@/components/local-ui/breadcrumb";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { isLoggedIn } from "@/lib/auth";
import { redirect } from "next/navigation";
import { BedDouble, Plane } from "lucide-react";
import routes from "@/data/routes.json";

export default async function MyBookingsLayout({ flights, stays }) {
  const loggedIn = await isLoggedIn();

  if (!loggedIn) {
    return redirect(
      routes.login.path +
        "?callbackPath=" +
        encodeURIComponent("/user/my_bookings"),
    );
  }
  return (
    <main className="min-h-screen bg-[#f5f7fa] pb-16">
      <div className="mx-auto w-[95%] max-w-7xl pt-6">
        <BreadcrumbUI className="mb-4" />
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#003580]">My Bookings</h1>
            <p className="mt-1 text-sm text-[#595959]">
              View, manage and track your upcoming flights and stays.
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm text-[#595959]">
            <span className="font-semibold text-[#003580]">Show</span>
            <select className="h-10 rounded-md border border-[#e7e7e7] bg-white px-3 text-sm font-medium text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-[#006ce4]">
              <option value="all">All bookings</option>
              <option value="upcoming">Upcoming</option>
              <option value="past">Past</option>
            </select>
          </label>
        </div>
        <Tabs defaultValue="flights" className="w-full">
          <TabsList className="mb-4 flex h-auto w-full flex-col gap-1 rounded-lg border border-[#e7e7e7] bg-white p-1 shadow-xs sm:w-fit sm:flex-row">
            <TabsTrigger
              value="flights"
              className="h-10 w-full gap-2 rounded-md px-5 font-bold text-[#003580] data-[state=active]:bg-[#ebf3ff] data-[state=active]:text-[#006ce4] sm:w-auto"
            >
              <Plane className="h-4 w-4" />
              <span>Flights</span>
            </TabsTrigger>
            <TabsTrigger
              value="stays"
              className="h-10 w-full gap-2 rounded-md px-5 font-bold text-[#003580] data-[state=active]:bg-[#ebf3ff] data-[state=active]:text-[#006ce4] sm:w-auto"
            >
              <BedDouble className="h-4 w-4" />
              <span>Stays</span>
            </TabsTrigger>
          </TabsList>
          <TabsContent className="flex flex-col gap-3" value="flights">
            {flights}
          </TabsContent>
          <TabsContent className="flex flex-col gap-3" value="stays">
            {stays}
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
