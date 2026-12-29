import { TabsTrigger, Tabs, TabsList, TabsContent } from "@/components/ui/tabs";

import { AccountDetails } from "@/components/pages/profile/AccountDetails";
import { TicketsOrBookings } from "@/components/pages/profile/TicketsOrBookings";
import SavedCards from "./SavedCards";

export function ProfileData({ userDetails, tab }) {
  return (
    <Tabs
      className="mt-8 w-full bg-transparent p-0"
      defaultValue={tab || "account"}
    >
      <TabsList className="mb-5 flex h-auto w-full flex-col justify-start gap-1 rounded-lg border border-[#e7e7e7] bg-white p-1 shadow-xs sm:w-fit sm:flex-row">
        <TabsTrigger
          value="account"
          className="h-10 w-full rounded-md px-4 font-bold text-[#003580] data-[state=active]:bg-[#ebf3ff] data-[state=active]:text-[#006ce4] sm:w-auto"
        >
          Account
        </TabsTrigger>
        <TabsTrigger
          value="tickets/bookings"
          className="h-10 w-full rounded-md px-4 font-bold text-[#003580] data-[state=active]:bg-[#ebf3ff] data-[state=active]:text-[#006ce4] sm:w-auto"
        >
          Tickets / Bookings
        </TabsTrigger>
        <TabsTrigger
          value="payment_methods"
          className="h-10 w-full rounded-md px-4 font-bold text-[#003580] data-[state=active]:bg-[#ebf3ff] data-[state=active]:text-[#006ce4] sm:w-auto"
        >
          Payment Methods
        </TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        <AccountDetails userDetails={userDetails} />
      </TabsContent>
      <TabsContent value="tickets/bookings">
        <TicketsOrBookings />
      </TabsContent>
      <TabsContent value="payment_methods">
        <SavedCards />
      </TabsContent>
    </Tabs>
  );
}
