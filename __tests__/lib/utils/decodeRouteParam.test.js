import { describe, expect, test } from "vitest";
import { decodeRouteParam } from "../../../lib/utils";

describe("Route parameter decoding Testing", () => {
  test("Testing encoded hotel slugs are decoded to the stored slug", () => {
    expect(
      decodeRouteParam(
        "white-mountain-lodge-%26-suites-resort-and-spa-lat39.717941-lon-104.952133",
      ),
    ).toBe(
      "white-mountain-lodge-&-suites-resort-and-spa-lat39.717941-lon-104.952133",
    );
  });

  test("Testing plain slugs pass through untouched", () => {
    expect(decodeRouteParam("mara-river-tented-camp")).toBe(
      "mara-river-tented-camp",
    );
  });

  test("Testing malformed escape sequences fall back to the raw value", () => {
    expect(decodeRouteParam("suite-100%-view")).toBe("suite-100%-view");
  });

  test("Testing non-string values are returned as-is", () => {
    expect(decodeRouteParam(undefined)).toBeUndefined();
  });
});
