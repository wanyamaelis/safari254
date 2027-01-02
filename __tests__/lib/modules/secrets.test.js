import { beforeEach, describe, expect, test } from "vitest";
import {
  decryptSecret,
  encryptSecret,
  isEncryptedSecret,
} from "../../../lib/modules/secrets";

describe("Supplier credential encryption Testing", () => {
  beforeEach(() => {
    if (!process.env.AUTH_SECRET) {
      process.env.AUTH_SECRET = "vitest-module-credentials-secret";
    }
  });

  test("Testing secrets round-trip without exposing the plain value", () => {
    const encrypted = encryptSecret("viator-secret-key-99");

    expect(encrypted).not.toContain("viator-secret-key-99");
    expect(isEncryptedSecret(encrypted)).toBe(true);
    expect(decryptSecret(encrypted)).toBe("viator-secret-key-99");
  });

  test("Testing encryption uses a fresh IV so identical values differ", () => {
    const first = encryptSecret("same-value");
    const second = encryptSecret("same-value");

    expect(first).not.toBe(second);
    expect(decryptSecret(first)).toBe("same-value");
    expect(decryptSecret(second)).toBe("same-value");
  });

  test("Testing tampered or malformed secrets are rejected", () => {
    const encrypted = encryptSecret("secret");
    const parts = encrypted.split(":");
    parts[3] = `${parts[3].slice(0, -2)}AA`;

    expect(() => decryptSecret(parts.join(":"))).toThrow();
    expect(() => decryptSecret("not-an-encrypted-value")).toThrow();
    expect(decryptSecret("")).toBe("");
  });
});
