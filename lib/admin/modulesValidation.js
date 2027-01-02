import { z } from "zod";
import {
  ENVIRONMENTS,
  SUPPORTED_CURRENCIES,
  getSupplierDefinition,
} from "@/data/modules";

const ENVIRONMENT_VALUES = ENVIRONMENTS.map((environment) => environment.value);

const percentField = (label) =>
  z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() !== "" ? Number(value) : value,
    z
      .number({
        required_error: `${label} is required`,
        invalid_type_error: `${label} must be a number`,
      })
      .finite(`${label} must be a number`)
      .min(0, `${label} can't be negative`)
      .max(100, `${label} can't exceed 100%`),
  );

const moduleUpdateSchema = z
  .object({
    status: z.enum(["active", "inactive"]).optional(),
    currency: z
      .enum(SUPPORTED_CURRENCIES)
      .optional(),
    markup: z
      .object({
        b2cPercent: percentField("B2C markup").optional(),
        b2bPercent: percentField("B2B markup").optional(),
        taxPercent: percentField("Tax").optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

const credentialValueSchema = z
  .string({ invalid_type_error: "Credential values must be text" })
  .trim()
  .max(2000, "Credential value is too long");

const supplierUpdateSchema = z
  .object({
    enabled: z.boolean().optional(),
    environment: z.enum(ENVIRONMENT_VALUES).optional(),
    credentials: z.record(z.union([z.string(), z.null()])).optional(),
    clearCredentials: z.boolean().optional(),
  })
  .strict();

function zodFailure(error, fallbackMessage) {
  const errors = {};
  for (const issue of error.issues) {
    const path = issue.path.join(".");
    if (path && !errors[path]) errors[path] = issue.message;
  }
  return {
    success: false,
    message: fallbackMessage,
    errors,
    status: 400,
  };
}

export function validateModuleUpdate(payload) {
  const result = moduleUpdateSchema.safeParse(payload ?? {});
  if (!result.success) {
    return zodFailure(
      result.error,
      "Check the module settings and try again.",
    );
  }

  const data = result.data;
  if (data.markup) {
    const cleanMarkup = {};
    for (const [key, value] of Object.entries(data.markup)) {
      if (value !== undefined) cleanMarkup[key] = value;
    }
    if (Object.keys(cleanMarkup).length === 0) {
      delete data.markup;
    } else {
      data.markup = cleanMarkup;
    }
  }

  if (!data.status && !data.currency && !data.markup) {
    return { success: false, message: "No changes to save.", status: 400 };
  }

  return { success: true, data };
}

export function validateSupplierUpdate(moduleKey, supplierKey, payload) {
  const supplierDef = getSupplierDefinition(moduleKey, supplierKey);
  if (!supplierDef) {
    return { success: false, message: "Unknown supplier.", status: 404 };
  }

  const result = supplierUpdateSchema.safeParse(payload ?? {});
  if (!result.success) {
    return zodFailure(
      result.error,
      "Check the supplier settings and try again.",
    );
  }

  const data = result.data;
  const hasCredentialsInput =
    data.credentials && Object.keys(data.credentials).length > 0;

  if (
    data.enabled === undefined &&
    data.environment === undefined &&
    !hasCredentialsInput &&
    !data.clearCredentials
  ) {
    return { success: false, message: "No changes to save.", status: 400 };
  }

  if (data.credentials) {
    const allowedKeys = new Set(
      (supplierDef.credentialFields || []).map((field) => field.key),
    );
    const cleanCredentials = {};
    const errors = {};

    for (const [key, value] of Object.entries(data.credentials)) {
      if (!allowedKeys.has(key)) {
        errors[key] = "Unknown credential field.";
        continue;
      }
      if (value === null || value === "") continue;
      const parsed = credentialValueSchema.safeParse(value);
      if (!parsed.success) {
        errors[key] = parsed.error.issues[0]?.message || "Invalid value.";
        continue;
      }
      if (parsed.data === "") continue;
      cleanCredentials[key] = parsed.data;
    }

    if (Object.keys(errors).length > 0) {
      return {
        success: false,
        message: "Check the highlighted credentials and try again.",
        errors,
        status: 400,
      };
    }

    if (Object.keys(cleanCredentials).length === 0) {
      delete data.credentials;
    } else {
      data.credentials = cleanCredentials;
    }
  }

  if (
    data.enabled === undefined &&
    data.environment === undefined &&
    !data.credentials &&
    !data.clearCredentials
  ) {
    return { success: false, message: "No changes to save.", status: 400 };
  }

  return { success: true, data };
}
