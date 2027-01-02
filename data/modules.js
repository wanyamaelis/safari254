export const SUPPORTED_CURRENCIES = [
  "USD",
  "EUR",
  "GBP",
  "KES",
  "AED",
  "ZAR",
  "TZS",
  "UGX",
];

export const ENVIRONMENTS = [
  { value: "development", label: "Development (sandbox)" },
  { value: "production", label: "Production (live)" },
];

const secretField = (key, label, placeholder) => ({
  key,
  label,
  placeholder,
  secret: true,
  required: true,
});

const apiKeyFields = (
  placeholder = "Paste the API key from your partner dashboard",
) => [secretField("apiKey", "API key", placeholder)];

const ownInventory = ({
  key = "own-inventory",
  name = "Own inventory",
  description,
  defaultEnabled = false,
} = {}) => ({
  key,
  name,
  category: "Direct",
  description:
    description ||
    "Products, rates and availability you load yourself. No supplier contract or API key is needed.",
  credentialFields: [],
  defaultEnabled,
});

export const MODULES = [
  {
    key: "stays",
    name: "Stays",
    icon: "bed",
    kind: "core",
    summary: "Hotels and apartments from your own contracts and bedbanks.",
    description:
      "Run hotel and apartment bookings on your own inventory, on live bedbank APIs, or both in the same search, with calendar pricing, room selection, vouchers and a back office.",
    defaultStatus: "active",
    defaultCurrency: "USD",
    suppliers: [
      ownInventory({
        description:
          "Hotels, rooms and rates you load or contract directly. Powers the current stays booking flow.",
        defaultEnabled: true,
      }),
      {
        key: "hotelbeds",
        name: "Hotelbeds",
        category: "Bedbank",
        description:
          "Live hotel availability and rates from Hotelbeds. Requests are signed with your API key and shared secret.",
        docsUrl: "https://developer.hotelbeds.com/",
        adapter: "hotelbeds",
        credentialFields: [
          secretField("apiKey", "API key", "Your Hotelbeds API key"),
          secretField("secret", "Shared secret", "Your Hotelbeds shared secret"),
        ],
      },
      {
        key: "ratehawk",
        name: "RateHawk",
        category: "Bedbank",
        description:
          "Hotel inventory from RateHawk (Emerging Travel Group). Requires an approved partner account.",
        docsUrl: "https://www.ratehawk.com/",
        credentialFields: apiKeyFields("RateHawk API key"),
      },
      {
        key: "agoda",
        name: "Agoda",
        category: "Bedbank",
        description:
          "Agoda hotel supply through their affiliate partner API.",
        docsUrl: "https://partners.agoda.com/",
        credentialFields: apiKeyFields("Agoda partner API key"),
      },
      {
        key: "stuba",
        name: "Stuba",
        category: "Bedbank",
        description:
          "Stuba hotel supply for contracted and dynamic rates.",
        docsUrl: "https://www.stuba.com/",
        credentialFields: apiKeyFields("Stuba API key"),
      },
    ],
  },
  {
    key: "flights",
    name: "Flights",
    icon: "plane",
    kind: "core",
    summary: "Airline fares from Amadeus, Duffel, Kiwi, Sabre, TBO and more.",
    description:
      "Search and book airline fares from your own flight data or live flight APIs, with fare rules, passenger details, ticketing and vouchers.",
    defaultStatus: "active",
    defaultCurrency: "USD",
    suppliers: [
      ownInventory({
        description:
          "Flight schedules, fares and seats loaded into your own database. Powers the current flights booking flow.",
        defaultEnabled: true,
      }),
      {
        key: "amadeus",
        name: "Amadeus",
        category: "Flight API",
        description:
          "Amadeus Self-Service flight offers and booking. Exchanges a client ID and secret for an access token.",
        docsUrl: "https://developers.amadeus.com/",
        adapter: "amadeus",
        credentialFields: [
          secretField("clientId", "Client ID", "Amadeus API key (client ID)"),
          secretField("clientSecret", "Client secret", "Amadeus API secret"),
        ],
      },
      {
        key: "duffel",
        name: "Duffel",
        category: "Flight API",
        description:
          "Duffel's airline content API for searching, ancillary selection and instant ticketing.",
        docsUrl: "https://duffel.com/docs",
        adapter: "duffel",
        credentialFields: [
          secretField("accessToken", "Access token", "Duffel live or test access token"),
        ],
      },
      {
        key: "kiwi",
        name: "Kiwi",
        category: "Flight API",
        description:
          "Kiwi.com (Tequila) flight search and booking API.",
        docsUrl: "https://tequila.kiwi.com/",
        credentialFields: apiKeyFields("Kiwi Tequila API key"),
      },
      {
        key: "sabre",
        name: "Sabre",
        category: "Flight API",
        description:
          "Sabre Dev Studio flight shopping and booking APIs.",
        docsUrl: "https://developer.sabre.com/",
        credentialFields: [
          secretField("clientId", "Client ID", "Sabre client ID"),
          secretField("clientSecret", "Client secret", "Sabre client secret"),
        ],
      },
      {
        key: "tbo",
        name: "TBO",
        category: "Flight API",
        description:
          "TBO flight content API using your agency username and password.",
        docsUrl: "https://www.tbotech.com/",
        credentialFields: [
          secretField("username", "Username", "TBO API username"),
          secretField("password", "Password", "TBO API password"),
        ],
      },
    ],
  },
  {
    key: "tours",
    name: "Tours & activities",
    icon: "compass",
    kind: "extension",
    summary: "Your own tours and activities, plus Viator and Tiqets supply.",
    description:
      "Sell tours, day trips and attraction tickets from your own products or from activity marketplaces such as Viator and Tiqets.",
    defaultStatus: "inactive",
    defaultCurrency: "USD",
    suppliers: [
      ownInventory({
        description:
          "Tours and activities you operate or contract directly, with your own rates and availability.",
      }),
      {
        key: "viator",
        name: "Viator",
        category: "Activities",
        description:
          "Tours, activities and attraction tickets from Viator's Partner API. Authenticated with your exp-api-key.",
        docsUrl: "https://docs.viator.com/partner-api/",
        adapter: "viator",
        credentialFields: [
          secretField("apiKey", "API key", "Viator Partner API key (exp-api-key)"),
        ],
      },
      {
        key: "tiqets",
        name: "Tiqets",
        category: "Attractions",
        description:
          "Museum and attraction tickets from Tiqets' supplier API.",
        docsUrl: "https://developers.tiqets.com/",
        credentialFields: apiKeyFields("Tiqets API key"),
      },
    ],
  },
  {
    key: "cars",
    name: "Cars & transfers",
    icon: "car",
    kind: "extension",
    summary: "Car rental and transfers from your fleet, Cartrawler, Discovercars and Kiwitaxi.",
    description:
      "Offer self-drive car rental and airport transfers from your own fleet or from car rental partners, with pickup details and vouchers.",
    defaultStatus: "inactive",
    defaultCurrency: "USD",
    suppliers: [
      ownInventory({
        key: "own-fleet",
        name: "Own fleet",
        description:
          "Vehicles and transfer routes you operate yourself, with your own rates and availability.",
      }),
      {
        key: "cartrawler",
        name: "Cartrawler",
        category: "Car rental",
        description:
          "Car rental supply from Cartrawler's partner API.",
        docsUrl: "https://www.cartrawler.com/",
        credentialFields: apiKeyFields("Cartrawler API key"),
      },
      {
        key: "discovercars",
        name: "Discovercars",
        category: "Car rental",
        description:
          "Car rental inventory through the Discovercars partner API.",
        docsUrl: "https://www.discovercars.com/",
        credentialFields: apiKeyFields("Discovercars API key"),
      },
      {
        key: "kiwitaxi",
        name: "Kiwitaxi",
        category: "Transfers",
        description:
          "Airport and intercity transfers from Kiwitaxi's partner API.",
        docsUrl: "https://kiwitaxi.com/",
        credentialFields: apiKeyFields("Kiwitaxi API key"),
      },
    ],
  },
  {
    key: "visa",
    name: "Visa",
    icon: "visa",
    kind: "extension",
    summary: "Visa requirements, online applications and case tracking.",
    description:
      "Publish visa requirements and let customers submit applications online, then track each case from the admin back office.",
    defaultStatus: "inactive",
    defaultCurrency: "USD",
    suppliers: [
      ownInventory({
        key: "own-visa-desk",
        name: "Own visa desk",
        description:
          "Visa requirements, applications and case tracking handled by your team. No external supplier connection.",
      }),
    ],
  },
  {
    key: "umrah",
    name: "Umrah & Hajj",
    icon: "umrah",
    kind: "extension",
    summary: "Umrah and Hajj packages and pilgrim groups.",
    description:
      "Package Umrah and Hajj itineraries, manage pilgrim groups and collect traveller details for visas and hotels.",
    defaultStatus: "inactive",
    defaultCurrency: "USD",
    suppliers: [
      ownInventory({
        description:
          "Umrah and Hajj packages you build and sell directly, including pilgrim group management.",
      }),
    ],
  },
  {
    key: "ferries",
    name: "Ferries",
    icon: "ship",
    kind: "extension",
    summary: "Ferry crossings through the Kikoto Ferries API.",
    description:
      "Search ferry routes, times and fares and issue crossing tickets through the Kikoto Ferries API.",
    defaultStatus: "inactive",
    defaultCurrency: "USD",
    suppliers: [
      {
        key: "kikoto",
        name: "Kikoto Ferries",
        category: "Ferry API",
        description:
          "Ferry crossings and ticket issuance through the Kikoto Ferries API.",
        docsUrl: "https://kikoto.com/",
        credentialFields: apiKeyFields("Kikoto Ferries API key"),
      },
    ],
  },
  {
    key: "esim",
    name: "eSIM",
    icon: "esim",
    kind: "extension",
    summary: "Travel data plans through the Airalo API.",
    description:
      "Sell travel data plans and deliver eSIM QR codes to customers through the Airalo partner API.",
    defaultStatus: "inactive",
    defaultCurrency: "USD",
    suppliers: [
      {
        key: "airalo",
        name: "Airalo",
        category: "eSIM API",
        description:
          "Travel data plans and eSIM fulfilment from Airalo's partner API. Exchanges a client ID and secret for a token.",
        docsUrl: "https://partners.airalo.com/",
        adapter: "airalo",
        credentialFields: [
          secretField("clientId", "Client ID", "Airalo API client ID"),
          secretField("clientSecret", "Client secret", "Airalo API client secret"),
        ],
      },
    ],
  },
  {
    key: "cruises",
    name: "Cruises",
    icon: "anchor",
    kind: "extension",
    summary: "Cruise sailings and cabins through Widgety.",
    description:
      "Publish cruise sailings, itineraries and cabin categories from Widgety and take bookings against them.",
    defaultStatus: "inactive",
    defaultCurrency: "USD",
    suppliers: [
      {
        key: "widgety",
        name: "Widgety",
        category: "Cruise API",
        description: "Cruise sailings, itineraries and cabin data through Widgety.",
        docsUrl: "https://widgety.com/",
        credentialFields: apiKeyFields("Widgety API key"),
      },
    ],
  },
  {
    key: "bus",
    name: "Bus",
    icon: "bus",
    kind: "extension",
    summary: "Your own bus routes, schedules and seats.",
    description:
      "Run intercity bus routes on your own schedules, with seat selection and mobile tickets.",
    defaultStatus: "inactive",
    defaultCurrency: "USD",
    suppliers: [
      ownInventory({
        description:
          "Bus routes, schedules and seat maps that you manage directly.",
      }),
    ],
  },
  {
    key: "rail",
    name: "Rail",
    icon: "train",
    kind: "extension",
    summary: "Train tickets through your rail supplier.",
    description:
      "Search train journeys and issue rail tickets through your contracted rail supplier.",
    defaultStatus: "inactive",
    defaultCurrency: "USD",
    suppliers: [
      {
        key: "rail-supplier",
        name: "Rail supplier",
        category: "Rail API",
        description:
          "Train search and ticket issuance through your contracted rail supplier's API.",
        credentialFields: apiKeyFields("Rail supplier API key"),
      },
    ],
  },
  {
    key: "ai-trip-planner",
    name: "AI trip planner",
    icon: "sparkles",
    kind: "extension",
    summary: "AI-built trip plans your customers can book.",
    description:
      "Let customers describe a trip and receive an AI-built day-by-day plan they can turn into bookings for the modules you sell.",
    defaultStatus: "inactive",
    defaultCurrency: "USD",
    suppliers: [
      ownInventory({
        key: "ai-gateway",
        name: "Vercel AI Gateway",
        description:
          "Built-in AI access on Vercel. No partner contract or API key is needed for the trip planner.",
      }),
    ],
  },
];

export const MODULE_MAP = Object.fromEntries(
  MODULES.map((moduleDef) => [moduleDef.key, moduleDef]),
);

export function getModuleDefinition(moduleKey) {
  return MODULE_MAP[moduleKey] || null;
}

export function getSupplierDefinition(moduleKey, supplierKey) {
  const moduleDef = getModuleDefinition(moduleKey);
  if (!moduleDef) return null;
  return (
    moduleDef.suppliers.find((supplier) => supplier.key === supplierKey) || null
  );
}

export function defaultSupplierState(supplierDef) {
  return {
    supplierKey: supplierDef.key,
    enabled: Boolean(supplierDef.defaultEnabled),
    environment: "development",
    credentials: {},
    lastTest: null,
  };
}

export function defaultModuleState(moduleDef) {
  return {
    status: moduleDef.defaultStatus === "active" ? "active" : "inactive",
    currency: moduleDef.defaultCurrency || "USD",
    markup: {
      b2cPercent: 0,
      b2bPercent: 0,
      taxPercent: 0,
    },
    suppliers: moduleDef.suppliers.map(defaultSupplierState),
  };
}
