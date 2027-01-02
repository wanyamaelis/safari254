import { describe, expect, test } from "vitest";
import {
  validateModuleUpdate,
  validateSupplierUpdate,
} from "../../../lib/admin/modulesValidation";
import {
  MODULES,
  SUPPORTED_CURRENCIES,
  getSupplierDefinition,
} from "../../../data/modules";
import { hasLiveSupplierTest } from "../../../lib/modules/supplierTests";

describe("Modules admin validation Testing", () => {
  test("Testing module updates coerce markup strings and accept status and currency", () => {
    const result = validateModuleUpdate({
      status: "active",
      currency: "KES",
      markup: { b2cPercent: "12.5", b2bPercent: 8, taxPercent: "0" },
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      status: "active",
      currency: "KES",
      markup: { b2cPercent: 12.5, b2bPercent: 8, taxPercent: 0 },
    });
  });

  test("Testing module updates reject unknown fields, bad currencies and out-of-range markup", () => {
    expect(validateModuleUpdate({ status: "paused" }).success).toBe(false);
    expect(validateModuleUpdate({ currency: "XYZ" }).success).toBe(false);
    expect(validateModuleUpdate({ role: "admin" }).success).toBe(false);
    expect(
      validateModuleUpdate({ markup: { b2cPercent: 150 } }).success,
    ).toBe(false);
    expect(
      validateModuleUpdate({ markup: { taxPercent: -1 } }).success,
    ).toBe(false);
    expect(validateModuleUpdate({}).success).toBe(false);
  });

  test("Testing supplier updates accept credentials, environment and clears", () => {
    const result = validateSupplierUpdate("tours", "viator", {
      environment: "development",
      credentials: { apiKey: "  viator-key-123  ", ignored: "x" },
    });

    expect(result.success).toBe(false);
    expect(result.errors).toHaveProperty("ignored");

    const valid = validateSupplierUpdate("tours", "viator", {
      environment: "development",
      credentials: { apiKey: "  viator-key-123  " },
    });

    expect(valid.success).toBe(true);
    expect(valid.data).toEqual({
      environment: "development",
      credentials: { apiKey: "viator-key-123" },
    });

    const cleared = validateSupplierUpdate("tours", "viator", {
      clearCredentials: true,
    });
    expect(cleared.success).toBe(true);
  });

  test("Testing supplier updates reject empty payloads and unknown suppliers", () => {
    expect(validateSupplierUpdate("tours", "viator", {}).success).toBe(false);
    expect(
      validateSupplierUpdate("tours", "viator", { credentials: { apiKey: " " } })
        .success,
    ).toBe(false);
    expect(
      validateSupplierUpdate("tours", "not-real", { enabled: true }).status,
    ).toBe(404);
  });
});

describe("Modules catalog integrity Testing", () => {
  test("Testing every module has a unique key and valid defaults", () => {
    const keys = MODULES.map((moduleDef) => moduleDef.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toContain("stays");
    expect(keys).toContain("flights");
    expect(keys).toContain("tours");

    for (const moduleDef of MODULES) {
      expect(["core", "extension"]).toContain(moduleDef.kind);
      expect(["active", "inactive"]).toContain(moduleDef.defaultStatus);
      expect(SUPPORTED_CURRENCIES).toContain(moduleDef.defaultCurrency);
    }
  });

  test("Testing every supplier has unique keys within its module and Viator is wired", () => {
    for (const moduleDef of MODULES) {
      const supplierKeys = moduleDef.suppliers.map((supplier) => supplier.key);
      expect(new Set(supplierKeys).size).toBe(supplierKeys.length);

      for (const supplier of moduleDef.suppliers) {
        for (const field of supplier.credentialFields || []) {
          expect(field.key).toBeTruthy();
          expect(field.label).toBeTruthy();
        }
      }
    }

    const viator = getSupplierDefinition("tours", "viator");
    expect(viator).toBeTruthy();
    expect(viator.adapter).toBe("viator");
    expect(viator.credentialFields.map((field) => field.key)).toEqual([
      "apiKey",
    ]);
  });

  test("Testing every supplier adapter referenced by the catalog has a connection test", () => {
    const adapters = MODULES.flatMap((moduleDef) =>
      moduleDef.suppliers.map((supplier) => supplier.adapter),
    ).filter(Boolean);

    expect(adapters.length).toBeGreaterThanOrEqual(11);
    for (const adapter of adapters) {
      expect(hasLiveSupplierTest(adapter)).toBe(true);
    }
  });
});
