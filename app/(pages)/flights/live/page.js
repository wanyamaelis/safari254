import { AlertCircle, Plane, Radio, Ticket } from "lucide-react";
import { auth } from "@/lib/auth";
import {
  listLiveFlightOrders,
  searchLiveFlights,
} from "@/lib/integrations/otaip/flightOrderService";
import {
  formatZodErrors,
  liveFlightSearchSchema,
} from "@/lib/zodSchemas/liveFlight";
import { LiveFlightSearchForm } from "@/components/pages/flights.live/sections/LiveFlightSearchForm";
import { LiveFlightOffers } from "@/components/pages/flights.live/sections/LiveFlightOffers";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Live flight booking | Matson Safaris",
  description:
    "Search live fares, hold a reservation and issue e-tickets on Matson Safaris using the open-source OTAIP flight, pricing and ticketing agents.",
};

const PIPELINE_STEPS = [
  {
    title: "Search",
    body: "AvailabilitySearch (OTAIP agent 1.1) queries the live inventory adapters and normalises every offer.",
    icon: Radio,
  },
  {
    title: "Price",
    body: "Each fare is re-priced with the passenger mix and cabin before it is held or shown at checkout.",
    icon: Plane,
  },
  {
    title: "Reserve",
    body: "PnrBuilder (agent 3.2) turns the held fare and traveller details into GDS PNR commands.",
    icon: Ticket,
  },
  {
    title: "Ticket",
    body: "TicketIssuance (agent 4.1) issues e-ticket numbers and coupons for every ticketed passenger.",
    icon: Ticket,
  },
];

const STATUS_STYLES = {
  reserved: "bg-[#fff7e0] text-[#8a5a00]",
  issuing: "bg-[#eaf3ff] text-[#004a9f]",
  ticketed: "bg-[#e8f6ec] text-[#006400]",
  expired: "bg-[#fdecec] text-[#a10000]",
  cancelled: "bg-[#f2f2f2] text-[#595959]",
};

function defaultDepartureDate() {
  return new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function buildLoginHref(values) {
  const query = new URLSearchParams({
    origin: values.origin,
    destination: values.destination,
    departureDate: values.departureDate,
    adults: String(values.adults),
    children: String(values.children),
    infants: String(values.infants),
    cabinClass: values.cabinClass,
  });
  return `/user/login?callbackPath=${encodeURIComponent(`/flights/live?${query.toString()}`)}`;
}

function formatDate(value) {
  return new Date(value).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function LiveFlightsPage({ searchParams = {} }) {
  const session = await auth();
  const isLoggedIn = Boolean(session?.user);

  const hasSearch = Boolean(searchParams.origin || searchParams.destination);
  const values = {
    origin: String(searchParams.origin || "").toUpperCase(),
    destination: String(searchParams.destination || "").toUpperCase(),
    departureDate: searchParams.departureDate || defaultDepartureDate(),
    adults: searchParams.adults ?? "1",
    children: searchParams.children ?? "0",
    infants: searchParams.infants ?? "0",
    cabinClass: searchParams.cabinClass || "economy",
    directOnly: ["true", "1", "on", "yes"].includes(
      String(searchParams.directOnly || "").toLowerCase(),
    ),
  };

  let search = null;
  let errors = {};
  let result = null;
  let searchError = "";

  if (hasSearch) {
    const parsed = liveFlightSearchSchema.safeParse(searchParams);
    if (!parsed.success) {
      errors = formatZodErrors(parsed.error);
    } else {
      search = parsed.data;
      try {
        result = await searchLiveFlights(search);
      } catch (error) {
        console.log("[flights/live] search failed", error);
        searchError =
          "Live flight search is temporarily unavailable. Please try again.";
      }
    }
  }

  const orders = isLoggedIn
    ? await listLiveFlightOrders(session.user.id).catch((error) => {
        console.log("[flights/live] orders failed", error.message);
        return [];
      })
    : [];

  return (
    <div className="min-h-screen bg-[#f5f7fa]">
      <section className="bg-[#003580] px-4 pb-16 pt-8 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">
            <Radio className="h-3.5 w-3.5" />
            <span>OTAIP live inventory</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl md:text-5xl">
            Search, price, reserve and ticket live fares
          </h1>
          <p className="max-w-2xl text-base font-normal leading-relaxed text-white/90 sm:text-lg">
            This checkout runs on OTAIP, the open-source travel agent platform:
            availability search, fare pricing, GDS PNR building and e-ticket
            issuance happen in one pipeline.
          </p>
        </div>
      </section>

      <div className="relative z-20 -mt-8 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-xl bg-[#febb02] p-1 shadow-2xl sm:p-1.5">
          <div className="rounded-lg bg-white p-4 sm:p-6">
            <div className="mb-4 flex items-center gap-2 text-base font-bold text-[#1a1a1a]">
              <Plane className="h-5 w-5 text-[#006ce4]" />
              <span>Search live inventory</span>
            </div>
            <LiveFlightSearchForm values={values} errors={errors} />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl space-y-8 px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PIPELINE_STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.title}
                className="rounded-lg border border-gray-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-[#1a1a1a]">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#eaf3ff] text-xs font-black text-[#006ce4]">
                    {index + 1}
                  </span>
                  <Icon className="h-4 w-4 text-[#006ce4]" />
                  {step.title}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#595959]">
                  {step.body}
                </p>
              </li>
            );
          })}
        </ol>

        {searchError && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-[#c10000]/20 bg-[#fdecec] px-4 py-3 text-sm font-medium text-[#a10000]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {searchError}
          </p>
        )}

        {search && result && (
          <section className="space-y-4">
            <h2 className="text-xl font-black tracking-tight text-[#1a1a1a]">
              Live fares from {search.origin} to {search.destination}
            </h2>
            <LiveFlightOffers
              offers={result.offers}
              search={search}
              isLoggedIn={isLoggedIn}
              userEmail={session?.user?.email || ""}
              loginHref={buildLoginHref(values)}
              sourceStatus={result.sourceStatus}
            />
          </section>
        )}

        {!hasSearch && (
          <section className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-10 text-center">
            <p className="text-lg font-bold text-[#1a1a1a]">
              Pick a route and date to see live fares
            </p>
            <p className="mx-auto mt-2 max-w-xl text-sm text-[#595959]">
              Enter 3-letter IATA airport codes (for example DXB to LHR), choose
              a departure date and we will query the OTAIP adapters, price the
              result and hold your chosen fare for 24 hours.
            </p>
          </section>
        )}

        {isLoggedIn && orders.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xl font-black tracking-tight text-[#1a1a1a]">
              Your live reservations
            </h2>
            <ul className="space-y-3">
              {orders.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-xs"
                >
                  <div>
                    <p className="font-mono text-lg font-black text-[#1a1a1a]">
                      {order.pnrLocator}
                    </p>
                    <p className="text-xs text-[#595959]">
                      {order.itinerary?.segments
                        ?.map(
                          (segment) =>
                            `${segment.carrier} ${segment.flight_number} ${segment.origin}→${segment.destination}`,
                        )
                        .join(" · ")}
                    </p>
                    <p className="mt-1 text-xs text-[#595959]">
                      Updated {formatDate(order.createdAt)}
                      {order.ticketNumbers?.length > 0
                        ? ` · Tickets ${order.ticketNumbers.join(", ")}`
                        : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-[#1a1a1a]">
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: order.price?.currency || "USD",
                      }).format(order.price?.total || 0)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${STATUS_STYLES[order.status] || STATUS_STYLES.reserved}`}
                    >
                      {order.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="text-xs leading-relaxed text-[#595959]">
          Reservations carry a 24-hour ticketing time limit and re-validate the
          fare and seat availability before an e-ticket is issued. Live
          inventory currently serves the routes in our scheduled network;
          payment collection for these held fares is handled separately from
          ticket issuance.
        </p>
      </main>
    </div>
  );
}
