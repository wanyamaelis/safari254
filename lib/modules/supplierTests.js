import "server-only";
import { createHash } from "crypto";

const REQUEST_TIMEOUT_MS = 8000;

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

async function testViator({ credentials, environment }) {
  const base =
    environment === "production"
      ? "https://api.viator.com/partner"
      : "https://api.sandbox.viator.com/partner";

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
  if (response.status === 401 || response.status === 403) {
    return failed(
      "Viator rejected the API key. Check that the key matches the selected environment.",
    );
  }
  return failed(`Viator responded with status ${response.status}.`);
}

async function testHotelbeds({ credentials, environment }) {
  const base =
    environment === "production"
      ? "https://api.hotelbeds.com"
      : "https://api.test.hotelbeds.com";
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
  if (response.status === 401 || response.status === 403) {
    return failed(
      "Hotelbeds rejected the API key or shared secret. Check that both match the selected environment.",
    );
  }
  return failed(`Hotelbeds responded with status ${response.status}.`);
}

async function testAmadeus({ credentials, environment }) {
  const base =
    environment === "production"
      ? "https://api.amadeus.com"
      : "https://test.api.amadeus.com";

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
  if (response.status === 401 || response.status === 403) {
    return failed(
      "Amadeus rejected the client ID or client secret. Check that both match the selected environment.",
    );
  }
  return failed(`Amadeus responded with status ${response.status}.`);
}

async function testDuffel({ credentials }) {
  const response = await fetchWithTimeout(
    "https://api.duffel.com/air/airports?limit=1",
    {
      headers: {
        Authorization: `Bearer ${credentials.accessToken}`,
        "Duffel-Version": "v2",
        Accept: "application/json",
      },
    },
  );

  if (response.ok) {
    return verified("Duffel accepted the access token.");
  }
  if (response.status === 401 || response.status === 403) {
    return failed("Duffel rejected the access token.");
  }
  return failed(`Duffel responded with status ${response.status}.`);
}

async function testAiralo({ credentials }) {
  const response = await fetchWithTimeout(
    "https://partners-api.airalo.com/v2/token",
    {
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
    },
  );

  if (response.ok) {
    const payload = await response.json().catch(() => null);
    if (payload?.data?.access_token || payload?.access_token) {
      return verified("Airalo issued an access token.");
    }
    return failed("Airalo accepted the request but returned no access token.");
  }
  if (response.status === 401 || response.status === 403) {
    return failed("Airalo rejected the client ID or client secret.");
  }
  return failed(`Airalo responded with status ${response.status}.`);
}

const ADAPTERS = {
  viator: testViator,
  hotelbeds: testHotelbeds,
  amadeus: testAmadeus,
  duffel: testDuffel,
  airalo: testAiralo,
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
