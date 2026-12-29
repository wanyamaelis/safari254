import { afterEach, describe, expect, test } from "vitest";
import {
  getAdminEmails,
  isAdminIdentity,
} from "../../../lib/auth/adminAccess";

const originalAdminEmails = process.env.ADMIN_EMAILS;

afterEach(() => {
  if (originalAdminEmails === undefined) {
    delete process.env.ADMIN_EMAILS;
  } else {
    process.env.ADMIN_EMAILS = originalAdminEmails;
  }
});

describe("Admin access identity Testing", () => {
  test("Testing the admin role grants access regardless of email", () => {
    delete process.env.ADMIN_EMAILS;
    expect(isAdminIdentity({ role: "admin", email: "owner@example.com" })).toBe(
      true,
    );
  });

  test("Testing the ADMIN_EMAILS allowlist grants access case-insensitively", () => {
    process.env.ADMIN_EMAILS = " Owner@Example.com , ops@example.com ";
    expect(getAdminEmails()).toEqual(["owner@example.com", "ops@example.com"]);
    expect(isAdminIdentity({ role: "user", email: "owner@example.com" })).toBe(
      true,
    );
    expect(isAdminIdentity({ role: undefined, email: "OPS@example.com" })).toBe(
      true,
    );
  });

  test("Testing regular users are denied by default", () => {
    process.env.ADMIN_EMAILS = "owner@example.com";
    expect(isAdminIdentity({ role: "user", email: "guest@example.com" })).toBe(
      false,
    );
    expect(isAdminIdentity({ role: undefined, email: "" })).toBe(false);
    expect(isAdminIdentity()).toBe(false);
  });

  test("Testing an empty allowlist denies everyone without the admin role", () => {
    process.env.ADMIN_EMAILS = "";
    expect(isAdminIdentity({ role: "user", email: "owner@example.com" })).toBe(
      false,
    );
  });
});
