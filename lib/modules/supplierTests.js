import "server-only";
import { createHash } from "crypto";

const REQUEST_TIMEOUT_MS = 8000;
const PRODUCTION = "production";

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...options,
      cache: "no-store",
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

function failed(message) {
  return { ok: false, status: "failed", message };
}

function verified(message) {
  return { ok: true, status: "verified", message };
}

function isRejected(status) {
  return status === 401 || status === 403;
}

function baseUrl(environment, productionUrl, sandboxUrl) {
  return environment === PRODUCTION ? productionUrl : sandboxUrl;
}

async function testViator({ credentials, environment }) {
  const base = baseUrl(
    environment,
    "https://api.viator.com/partner",
    "https://api.sandbox.viator.com/partner",
  );

  const response = await fetchWithTimeout(`${base}/products/search`, {
    method: "POST",
    headers: {
      "exp-api-key": credentials.apiKey,
      Accept: "application/json;version=2.0",
      "Accept-Language": "en-US",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      filtering: { freeText: "tour" },
      pagination: { start: 1, count: 1 },
    }),
  });

  if (response.ok) {
    return verified("Viator accepted the API key.");
  }
  if (isRejected(response.status)) {
    return failed(
      "Viator rejected the API key. Check that the key matches the selected environment.",
    );
  }
  return failed(`Viator responded with status ${response.status}.`);
}

async function testHotelbeds({ credentials, environment }) {
  const base = baseUrl(
    environment,
    "https://api.hotelbeds.com",
    "https://api.test.hotelbeds.com",
  );
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHash("sha256")
    .update(`${credentials.apiKey}${credentials.secret}${timestamp}`)
    .digest("hex");

  const response = await fetchWithTimeout(`${base}/hotel-api/1.0/status`, {
    headers: {
      "Api-key": credentials.apiKey,
      "X-Signature": signature,
      Accept: "application/json",
    },
  });

  if (response.ok) {
    return verified("Hotelbeds status endpoint returned OK.");
  }
  if (isRejected(response.status)) {
    return failed(
      "Hotelbeds rejected the API key or shared secret. Check that both match the selected environment.",
    );
  }
  return failed(`Hotelbeds responded with status ${response.status}.`);
}

async function testRateHawk({ credentials, environment }) {
  const base = baseUrl(
    environment,
    "https://api.ratehawk.com",
    "https://api-sandbox.ratehawk.com",
  );
  const basic = Buffer.from(
    `${credentials.keyId}:${credentials.apiKey}`,
  ).toString("base64");

  const response = await fetchWithTimeout(`${base}/api/b2b/v3/overview/`, {
    headers: {
      Authorization: `Basic ${basic}`,
      Accept: "application/json",
    },
  });

  if (response.ok) {
    return verified("RateHawk accepted the KEY_ID and API_KEY.");
  }
  if (isRejected(response.status)) {
    return failed(
      "RateHawk rejected the KEY_ID or API_KEY. Check that both match the selected environment.",
    );
  }
  return failed(`RateHawk responded with status ${response.status}.`);
}

async function testAmadeus({ credentials, environment }) {
  const base = baseUrl(
    environment,
    "https://api.amadeus.com",
    "https://test.api.amadeus.com",
  );

  const response = await fetchWithTimeout(
    `${base}/v1/security/oauth2/token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: credentials.clientId,
        client_secret: credentials.clientSecret,
      }).toString(),
    },
  );

  if (response.ok) {
    const payload = await response.json().catch(() => null);
    if (payload?.access_token) {
      return verified("Amadeus issued an access token.");
    }
    return failed("Amadeus accepted the request but returned no access token.");
  }
  if (isRejected(response.status)) {
    return failed(
      "Amadeus rejected the client ID or client secret. Check that both match the selected environment.",
    );
  }
  return failed(`Amadeus responded with status ${response.status}.`);
}

async function testDuffel({ credentials, environment }) {
  const token = credentials.accessToken || "";
  if (environment === PRODUCTION && token.startsWith("duffel_test_")) {
    return failed(
      "This is a Duffel test token. Switch the environment to Development or paste your live token.",
    );
  }
  if (environment !== PRODUCTION && token.startsWith("duffel_live_")) {
    return failed(
      "This is a Duffel live token. Switch the environment to Production before testing it.",
    );
  }

  const response = await fetchWithTimeout(
    "https://api.duffel.com/air/airports?limit=1",
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Duffel-Version": "v2",
        Accept: "application/json",
      },
    },
  );

  if (response.ok) {
    return verified("Duffel accepted the access token.");
  }
  if (isRejected(response.status)) {
    return failed("Duffel rejected the access token.");
  }
  return failed(`Duffel responded with status ${response.status}.`);
}

async function testKiwi({ credentials }) {
  const response = await fetchWithTimeout(
    "https://tequila-api.kiwi.com/locations/query?term=NBO&location_types=airport&limit=1",
    {
      headers: {
        apikey: credentials.apiKey,
        Accept: "application/json",
      },
    },
  );

  if (response.ok) {
    return verified("Kiwi accepted the API key.");
  }
  if (isRejected(response.status)) {
    return failed(
      "Kiwi rejected the API key. Confirm the key belongs to an approved Tequila project.",
    );
  }
  return failed(`Kiwi responded with status ${response.status}.`);
}

function sabreBasicAuth(userId, password) {
  const encode = (value) => Buffer.from(value).toString("base64");
  return Buffer.from(`${encode(userId)}:${encode(password)}`).toString(
    "base64",
  );
}

async function testSabre({ credentials, environment }) {
  const base = baseUrl(
    environment,
    "https://api.platform.sabre.com",
    "https://api.cert.platform.sabre.com",
  );

  const response = await fetchWithTimeout(`${base}/v2/auth/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${sabreBasicAuth(credentials.userId, credentials.password)}`,
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: "grant_type=client_credentials",
  });

  if (response.ok) {
    const payload = await response.json().catch(() => null);
    if (payload?.access_token) {
      return verified("Sabre issued an access token.");
    }
    return failed("Sabre accepted the request but returned no access token.");
  }
  if (isRejected(response.status)) {
    return failed(
      "Sabre rejected the user ID or password. Use the V1:EPR:PCC:Domain format and check the selected environment.",
    );
  }
  return failed(`Sabre responded with status ${response.status}.`);
}

async function testTbo({ credentials }) {
  const response = await fetchWithTimeout(
    "https://xmloutapi.tboair.com/API/V1/Authenticate/ValidateAgency",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        UserName: credentials.username,
        Password: credentials.password,
        BookingMode: "API",
        IPAddress: credentials.ipAddress,
      }),
    },
  );

  const payload = await response.json().catch(() => null);
  const errorCode = payload?.Error?.ErrorCode;
  const errorMessage = String(payload?.Error?.ErrorMessage || "").slice(0, 140);

  if (
    response.ok &&
    payload &&
    payload.IsSuccess !== false &&
    (!errorCode || errorCode === 0)
  ) {
    return verified("TBO accepted the agency credentials and issued a token.");
  }
  if (isRejected(response.status)) {
    return failed(
      "TBO rejected the username or password. Confirm TBO has whitelisted your server IP.",
    );
  }
  const codeText =
    typeof errorCode === "number" ? ` (code ${errorCode})` : "";
  const detailText = errorMessage ? ` ${errorMessage}` : "";
  return failed(`TBO authentication failed${codeText}.${detailText}`);
}

async function testTiqets({ credentials }) {
  const response = await fetchWithTimeout(
    "https://api.tiqets.com/v2/products?count=1",
    {
      headers: {
        Accept: "application/json",
        Authorization: `Token ${credentials.apiKey}`,
        "User-Agent": credentials.brandName,
      },
    },
  );

  if (response.ok) {
    return verified("Tiqets accepted the API key and brand name.");
  }
  if (isRejected(response.status)) {
    return failed(
      "Tiqets rejected the API key. Check that the key is active in your Tiqets partner portal.",
    );
  }
  return failed(`Tiqets responded with status ${response.status}.`);
}

async function testAiralo({ credentials }) {
  const request = async (url, options) => {
    const response = await fetchWithTimeout(url, options);
    if (response.status === 404 || response.status === 405) {
      await response.body?.cancel().catch(() => {});
      return null;
    }
    return response;
  };

  // v3 token endpoint takes JSON; older accounts still run the v2 form endpoint.
  let response = await request("https://api.partners.airalo.com/v3/token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: credentials.clientId,
      client_secret: credentials.clientSecret,
    }),
  });

  if (!response) {
    response = await request("https://api.partners.airalo.com/v2/token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: credentials.clientId,
        client_secret: credentials.clientSecret,
        grant_type: "client_credentials",
      }).toString(),
    });
  }

  if (!response) {
    return failed("Airalo's token endpoint could not be found.");
  }

  if (response.ok) {
    const payload = await response.json().catch(() => null);
    if (payload?.data?.access_token || payload?.access_token) {
      return verified("Airalo issued an access token.");
    }
    return failed("Airalo accepted the request but returned no access token.");
  }
  if (isRejected(response.status)) {
    return failed("Airalo rejected the client ID or client secret.");
  }
  return failed(`Airalo responded with status ${response.status}.`);
}

async function testWidgety({ credentials }) {
  const params = new URLSearchParams({
    app_id: credentials.appId,
    token: credentials.token,
  });

  const response = await fetchWithTimeout(
    `https://www.widgety.co.uk/api/cruises.json?${params.toString()}`,
    {
      headers: {
        Accept: "application/json;api_version=2",
      },
    },
  );

  await response.body?.cancel().catch(() => {});

  if (response.ok) {
    return verified("Widgety accepted the application ID and token.");
  }
  if (isRejected(response.status)) {
    return failed(
      "Widgety rejected the application ID or token. Check that both are active for the Cruises API.",
    );
  }
  return failed(`Widgety responded with status ${response.status}.`);
}

const ADAPTERS = {
  viator: testViator,
  hotelbeds: testHotelbeds,
  ratehawk: testRateHawk,
  amadeus: testAmadeus,
  duffel: testDuffel,
  kiwi: testKiwi,
  sabre: testSabre,
  tbo: testTbo,
  tiqets: testTiqets,
  airalo: testAiralo,
  widgety: testWidgety,
};

export function hasLiveSupplierTest(adapterId) {
  return Boolean(ADAPTERS[adapterId]);
}

export async function runSupplierTest(
  adapterId,
  { credentials, environment = "development", supplierName },
) {
  const adapter = ADAPTERS[adapterId];
  if (!adapter) {
    return {
      ok: true,
      status: "attention",
      message: `Credentials are stored, but ${supplierName} has no lightweight live check here. Confirm with a test search or booking once the module is live.`,
    };
  }

  try {
    return await adapter({ credentials, environment });
  } catch (error) {
    if (error?.name === "AbortError") {
      return failed(`${supplierName} didn't respond in time. Try again.`);
    }
    return failed(
      `Couldn't reach ${supplierName}. Check your network connection and try again.`,
    );
  }
}
