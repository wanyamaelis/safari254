import { createHash } from "crypto";
import { afterEach, describe, expect, test, vi } from "vitest";
import {
  hasLiveSupplierTest,
  runSupplierTest,
} from "../../../lib/modules/supplierTests";

function jsonResponse(body, { ok = true, status = 200 } = {}) {
  return {
    ok,
    status,
    json: async () => body,
    body: { cancel: async () => {} },
  };
}

function mockFetch(response) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Supplier connection adapters Testing", () => {
  test("Testing Hotelbeds signs the sandbox status call with SHA-256", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-02T00:00:00Z"));
    const fetchMock = mockFetch(jsonResponse({ status: "OK" }));

    const result = await runSupplierTest("hotelbeds", {
      credentials: { apiKey: "key-1", secret: "secret-1" },
      environment: "development",
    });

    const timestamp = Math.floor(Date.now() / 1000);
    const expectedSignature = createHash("sha256")
      .update(`key-1secret-1${timestamp}`)
      .digest("hex");

    expect(result.status).toBe("verified");
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.test.hotelbeds.com/hotel-api/1.0/status");
    expect(options.headers["Api-key"]).toBe("key-1");
    expect(options.headers["X-Signature"]).toBe(expectedSignature);
    vi.useRealTimers();
  });

  test("Testing RateHawk uses Basic auth and the environment host", async () => {
    const fetchMock = mockFetch(jsonResponse({ data: {} }));

    await runSupplierTest("ratehawk", {
      credentials: { keyId: "id-9", apiKey: "secret-9" },
      environment: "production",
    });

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.ratehawk.com/api/b2b/v3/overview/");
    expect(options.headers.Authorization).toBe(
      `Basic ${Buffer.from("id-9:secret-9").toString("base64")}`,
    );
  });

  test("Testing Sabre builds the double-Base64 credential against certification", async () => {
    const fetchMock = mockFetch(
      jsonResponse({ access_token: "sabre-token" }),
    );

    const result = await runSupplierTest("sabre", {
      credentials: { userId: "V1:123:7ABC:AA", password: "pw" },
      environment: "development",
    });

    const expectedInner = `${Buffer.from("V1:123:7ABC:AA").toString("base64")}:${Buffer.from("pw").toString("base64")}`;
    const expected = Buffer.from(expectedInner).toString("base64");

    expect(result.status).toBe("verified");
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.cert.platform.sabre.com/v2/auth/token");
    expect(options.headers.Authorization).toBe(`Basic ${expected}`);
    expect(options.body).toBe("grant_type=client_credentials");
  });

  test("Testing Kiwi sends the apikey header to Tequila", async () => {
    const fetchMock = mockFetch(jsonResponse({ locations: [] }));

    const result = await runSupplierTest("kiwi", {
      credentials: { apiKey: "kiwi-key" },
    });

    expect(result.status).toBe("verified");
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain("https://tequila-api.kiwi.com/locations/query");
    expect(options.headers.apikey).toBe("kiwi-key");
  });

  test("Testing TBO posts ValidateAgency fields and verifies the token response", async () => {
    const fetchMock = mockFetch(
      jsonResponse({
        TokenId: "token-123",
        Error: { ErrorCode: 0, ErrorMessage: "" },
        IsSuccess: true,
      }),
    );

    const result = await runSupplierTest("tbo", {
      credentials: {
        username: "tbo-user",
        password: "tbo-pass",
        ipAddress: "203.0.113.10",
      },
    });

    expect(result.status).toBe("verified");
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe(
      "https://xmloutapi.tboair.com/API/V1/Authenticate/ValidateAgency",
    );
    expect(JSON.parse(options.body)).toEqual({
      UserName: "tbo-user",
      Password: "tbo-pass",
      BookingMode: "API",
      IPAddress: "203.0.113.10",
    });
  });

  test("Testing Tiqets sends Token auth with the brand User-Agent", async () => {
    const fetchMock = mockFetch(jsonResponse({ products: [] }));

    const result = await runSupplierTest("tiqets", {
      credentials: { apiKey: "tiqets-key", brandName: "Safari254" },
    });

    expect(result.status).toBe("verified");
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.tiqets.com/v2/products?count=1");
    expect(options.headers.Authorization).toBe("Token tiqets-key");
    expect(options.headers["User-Agent"]).toBe("Safari254");
  });

  test("Testing Airalo calls the api.partners.airalo.com v3 token endpoint", async () => {
    const fetchMock = mockFetch(
      jsonResponse({ data: { access_token: "airalo-token" } }),
    );

    const result = await runSupplierTest("airalo", {
      credentials: { clientId: "cid", clientSecret: "csecret" },
    });

    expect(result.status).toBe("verified");
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.partners.airalo.com/v3/token");
    expect(JSON.parse(options.body)).toEqual({
      client_id: "cid",
      client_secret: "csecret",
    });
  });

  test("Testing Widgety passes app_id and token as query parameters", async () => {
    const fetchMock = mockFetch(jsonResponse({ cruises: [] }));

    const result = await runSupplierTest("widgety", {
      credentials: { appId: "app-1", token: "tok-1" },
    });

    expect(result.status).toBe("verified");
    const [url, options] = fetchMock.mock.calls[0];
    const parsed = new URL(url);
    expect(parsed.origin + parsed.pathname).toBe(
      "https://www.widgety.co.uk/api/cruises.json",
    );
    expect(parsed.searchParams.get("app_id")).toBe("app-1");
    expect(parsed.searchParams.get("token")).toBe("tok-1");
    expect(options.headers.Accept).toBe("application/json;api_version=2");
  });

  test("Testing Duffel rejects a test token on the production environment", async () => {
    const fetchMock = mockFetch(jsonResponse({}));

    const result = await runSupplierTest("duffel", {
      credentials: { accessToken: "duffel_test_abc" },
      environment: "production",
    });

    expect(result.status).toBe("failed");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("Testing suppliers without a live adapter return attention status", async () => {
    expect(hasLiveSupplierTest("widgety")).toBe(true);
    expect(hasLiveSupplierTest("rail-supplier")).toBe(false);

    const result = await runSupplierTest(undefined, {
      credentials: {},
      supplierName: "Rail supplier",
    });

    expect(result.status).toBe("attention");
    expect(result.message).toContain("Rail supplier");
  });
});
