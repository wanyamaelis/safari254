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

const plainField = (key, label, placeholder) => ({
  key,
  label,
  placeholder,
  secret: false,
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
}) => ({
  key,
  name,
  category: "Direct",
  description:
    description ||
    "Products, rates and availability you load yourself. No supplier contract or API key is needed.",
  auth: "No supplier API — runs on inventory you manage.",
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
          "Live hotel availability and rates through the Hotelbeds APItude Hotel API. Sandbox calls go to api.test.hotelbeds.com and live calls to api.hotelbeds.com.",
        docsUrl: "https://developer.hotelbeds.com/",
        adapter: "hotelbeds",
        auth: "Signed headers: Api-key plus X-Signature, a SHA-256 hash of API key, shared secret and Unix timestamp in seconds.",
        sdk: "REST API — no official Node SDK; sign requests server-side.",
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
          "Hotel inventory from RateHawk (Emerging Travel Group). Sandbox calls go to api-sandbox.ratehawk.com and live calls to api.ratehawk.com. Requires an approved partner account.",
        docsUrl: "https://docs.emergingtravel.com/",
        adapter: "ratehawk",
        auth: "HTTP Basic auth using your KEY_ID as the username and API_KEY as the password.",
        sdk: "REST API — no official Node SDK.",
        credentialFields: [
          secretField("keyId", "API key ID (KEY_ID)", "Your RateHawk KEY_ID"),
          secretField("apiKey", "API key (API_KEY)", "Your RateHawk API_KEY"),
        ],
      },
      {
        key: "agoda",
        name: "Agoda",
        category: "Bedbank",
        description:
          "Agoda hotel supply through the Connectivity partner API. Agoda issues your endpoints and IP allowlist after onboarding.",
        docsUrl: "https://developer.agoda.com/supply",
        auth: "OAuth 2.0 client credentials — exchange your client ID and secret for a Bearer token.",
        credentialFields: [
          secretField("clientId", "Client ID", "Your Agoda client ID"),
          secretField("clientSecret", "Client secret", "Your Agoda client secret"),
        ],
      },
      {
        key: "stuba",
        name: "Stuba",
        category: "Bedbank",
        description:
          "Stuba hotel supply through their JSON HAPI (test host testapijson.stuba.com). Stuba must whitelist your server IP before requests succeed.",
        docsUrl: "https://developer.stuba.com/",
        auth: "AuthApiKey header on JSON POST requests. Their XML interface instead carries organization, username and password in the request body.",
        credentialFields: [
          secretField(
            "authApiKey",
            "Auth API key (AuthApiKey header)",
            "Your Stuba JSON API AuthApiKey",
          ),
        ],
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
          "Amadeus Self-Service flight offers and booking. Sandbox calls go to test.api.amadeus.com and live calls to api.amadeus.com.",
        docsUrl: "https://developers.amadeus.com/",
        adapter: "amadeus",
        auth: "OAuth 2.0 client credentials exchanged at /v1/security/oauth2/token for a Bearer token.",
        sdk: "Official Node SDK: npm install amadeus",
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
          "Duffel's airline content API for searching, ancillary selection and instant ticketing. Test and live share api.duffel.com — the token prefix (duffel_test_ or duffel_live_) selects the mode.",
        docsUrl: "https://duffel.com/docs",
        adapter: "duffel",
        auth: "Authorization: Bearer <access token> plus a Duffel-Version header (v2).",
        sdk: "Official Node SDK: npm install @duffel/api",
        credentialFields: [
          secretField(
            "accessToken",
            "Access token",
            "Duffel test or live access token",
          ),
        ],
      },
      {
        key: "kiwi",
        name: "Kiwi.com",
        category: "Flight API",
        description:
          "Kiwi.com Tequila flight search and booking API at tequila-api.kiwi.com. Partner access requires an approved Kiwi.com project.",
        docsUrl: "https://tequila.kiwi.com/portal/docs/tequila_api",
        adapter: "kiwi",
        auth: "Personal API key sent in the apikey header.",
        credentialFields: [
          secretField(
            "apiKey",
            "API key (apikey header)",
            "Your Kiwi Tequila API key",
          ),
        ],
      },
      {
        key: "sabre",
        name: "Sabre",
        category: "Flight API",
        description:
          "Sabre Dev Studio flight shopping and booking. Certification calls go to api.cert.platform.sabre.com and live calls to api.platform.sabre.com.",
        docsUrl: "https://developer.sabre.com/",
        adapter: "sabre",
        auth: "OAuth 2.0 client credentials. The token call uses Sabre's double-Base64 Basic auth built from your User ID (V1:EPR:PCC:Domain) and password.",
        credentialFields: [
          secretField(
            "userId",
            "User ID (V1:EPR:PCC:Domain)",
            "e.g. V1:123456:7ABC:AA",
          ),
          secretField("password", "Password", "Your Sabre API password"),
        ],
      },
      {
        key: "tbo",
        name: "TBO",
        category: "Flight API",
        description:
          "TBO Tek flight API. TBO must whitelist your server IP, and sessions start with ValidateAgency, which returns a token valid for 24 hours.",
        docsUrl: "https://apidoc.tektravels.com/",
        adapter: "tbo",
        auth: "ValidateAgency with UserName, Password, BookingMode API and your whitelisted IPAddress; returns a TokenId.",
        credentialFields: [
          secretField("username", "Username", "TBO API username"),
          secretField("password", "Password", "TBO API password"),
          plainField(
            "ipAddress",
            "Whitelisted server IP",
            "Public IP registered with TBO",
          ),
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
          "Tours, activities and attraction tickets from Viator's Partner API. Sandbox calls go to api.sandbox.viator.com/partner and live calls to api.viator.com/partner.",
        docsUrl: "https://docs.viator.com/partner-api/",
        adapter: "viator",
        auth: "exp-api-key header plus Accept: application/json;version=2.0 on every request.",
        credentialFields: [
          secretField("apiKey", "API key", "Viator Partner API key (exp-api-key)"),
        ],
      },
      {
        key: "tiqets",
        name: "Tiqets",
        category: "Attractions",
        description:
          "Museum and attraction tickets from Tiqets' Distributor API at api.tiqets.com/v2. Booking endpoints also require RSA-signed JWT payloads.",
        docsUrl: "https://developers.tiqets.com/",
        adapter: "tiqets",
        auth: "Authorization: Token <API key> plus a User-Agent header carrying your company or brand name.",
        credentialFields: [
          secretField("apiKey", "API key", "Your Tiqets partner API key"),
          plainField(
            "brandName",
            "Company / brand name (User-Agent)",
            "e.g. Safari254",
          ),
        ],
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
          "Car rental supply through CarTrawler's Mobility API. CarTrawler provides environment endpoints and credentials through your partner manager.",
        docsUrl: "https://developer.cartrawler.com/",
        auth: "Authorization: Bearer <partner token> plus X-Mobility-Partner: <partner unique ID>.",
        credentialFields: [
          secretField(
            "partnerToken",
            "Partner token (Bearer)",
            "Mobility API partner token",
          ),
          secretField(
            "partnerId",
            "Partner unique ID (X-Mobility-Partner)",
            "Mobility API partner ID",
          ),
        ],
      },
      {
        key: "discovercars",
        name: "Discovercars",
        category: "Car rental",
        description:
          "Car rental supply through DiscoverCars B4B. There is no public API — DiscoverCars shares endpoints and credentials after a partnership agreement.",
        docsUrl: "https://www.discovercars.com/partners",
        auth: "Partner API key issued with your DiscoverCars B4B agreement.",
        credentialFields: apiKeyFields("Your DiscoverCars partner API key"),
      },
      {
        key: "kiwitaxi",
        name: "Kiwitaxi",
        category: "Transfers",
        description:
          "Airport and intercity transfers through Kiwitaxi. Your partner manager supplies credentials and sets the integration level (Web-API or Deep-API).",
        docsUrl: "https://kiwitaxi.com/",
        auth: "Security token passed as the security_token query parameter.",
        credentialFields: [
          secretField(
            "securityToken",
            "Security token",
            "Your Kiwitaxi security_token",
          ),
        ],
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
          "Ferry searches and ticketing through the Kikoto Ferries API, documented as part of the PHPTRAVELS ferry module (search at /api/ferries/search, booking at /api/ferries/booking/submit). Kikoto supplies the base URL and Bearer token.",
        docsUrl: "https://phptravels.com/",
        auth: "Authorization: Bearer <token> against the base URL Kikoto provides.",
        credentialFields: [
          plainField(
            "baseUrl",
            "API base URL",
            "https://ferries-api.example.com",
          ),
          secretField("token", "Bearer token", "Your Kikoto Bearer token"),
        ],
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
          "Travel data plans and eSIM fulfilment from Airalo's Partners API at api.partners.airalo.com. Tokens last 24 hours and should be cached (rate limit is 3 token requests per minute).",
        docsUrl: "https://developers.partners.airalo.com/",
        adapter: "airalo",
        auth: "OAuth 2.0 client credentials exchanged at /v3/token for a Bearer token.",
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
        description:
          "Cruise sailings, itineraries and cabin data from Widgety at widgety.co.uk/api. Widgety provides your app_id and token.",
        docsUrl: "https://www.widgety.co.uk/",
        adapter: "widgety",
        auth: "app_id and token query parameters plus the Accept: application/json;api_version=2 header.",
        credentialFields: [
          secretField("appId", "Application ID (app_id)", "Your Widgety app_id"),
          secretField("token", "API token", "Your Widgety token"),
        ],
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
          "Train search and ticket issuance through your contracted rail supplier. Your contract sets the endpoint and authentication scheme.",
        auth: "Set by your rail supplier contract.",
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
          "Built-in AI access on Vercel through the AI Gateway. No partner contract or API key is needed for the trip planner.",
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
