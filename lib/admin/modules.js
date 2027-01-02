import "server-only";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/db/utilsDB";
import { ModuleConfig } from "@/lib/db/models";
import {
  MODULES,
  defaultModuleState,
  defaultSupplierState,
  getModuleDefinition,
  getSupplierDefinition,
} from "@/data/modules";
import { decryptSecret, encryptSecret } from "@/lib/modules/secrets";
import { runSupplierTest } from "@/lib/modules/supplierTests";

export class ModuleAdminError extends Error {
  constructor(
    message,
    { code = "MODULE_ADMIN_ERROR", status = 400, errors } = {},
  ) {
    super(message);
    this.name = "ModuleAdminError";
    this.code = code;
    this.status = status;
    this.errors = errors;
  }
}

function finiteNumber(value, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

async function ensureDatabase() {
  await connectToDB();
  if (mongoose.connection.readyState !== 1) {
    throw new ModuleAdminError(
      "The database is unavailable right now. Try again in a moment.",
      { code: "DB_UNAVAILABLE", status: 503 },
    );
  }
}

function readStoredCredential(supplierDoc, fieldKey) {
  const credentials = supplierDoc?.credentials;
  if (!credentials) return "";
  const value =
    typeof credentials.get === "function"
      ? credentials.get(fieldKey)
      : credentials[fieldKey];
  return typeof value === "string" ? value : "";
}

function writeStoredCredential(supplierDoc, fieldKey, value) {
  if (!supplierDoc.credentials) supplierDoc.credentials = new Map();
  if (typeof supplierDoc.credentials.set === "function") {
    supplierDoc.credentials.set(fieldKey, value);
  } else {
    supplierDoc.credentials[fieldKey] = value;
  }
}

function clearStoredCredentials(supplierDoc) {
  supplierDoc.credentials = new Map();
}

function serializeLastTest(lastTest) {
  if (!lastTest?.testedAt) return null;
  return {
    ok: Boolean(lastTest.ok),
    status: lastTest.status || (lastTest.ok ? "verified" : "failed"),
    message: lastTest.message || "",
    testedAt: new Date(lastTest.testedAt).toISOString(),
  };
}

function serializeSupplier(supplierDef, supplierDoc) {
  const fields = (supplierDef.credentialFields || []).map((field) => ({
    key: field.key,
    label: field.label,
    placeholder: field.placeholder || "",
    required: field.required !== false,
    secret: field.secret !== false,
    configured: Boolean(readStoredCredential(supplierDoc, field.key)),
  }));

  const requiredFields = fields.filter((field) => field.required);
  const credentialsConfigured =
    requiredFields.length > 0 && requiredFields.every((field) => field.configured);

  return {
    key: supplierDef.key,
    name: supplierDef.name,
    category: supplierDef.category,
    description: supplierDef.description,
    docsUrl: supplierDef.docsUrl || null,
    auth: supplierDef.auth || null,
    sdk: supplierDef.sdk || null,
    liveTestAvailable: Boolean(supplierDef.adapter),
    needsCredentials: fields.length > 0,
    enabled: Boolean(supplierDoc?.enabled),
    environment:
      supplierDoc?.environment === "production" ? "production" : "development",
    fields,
    credentialsConfigured,
    lastTest: serializeLastTest(supplierDoc?.lastTest),
  };
}

function serializeModule(moduleDef, configDoc) {
  const defaults = defaultModuleState(moduleDef);
  const suppliers = moduleDef.suppliers.map((supplierDef) => {
    const stored = configDoc?.suppliers?.find(
      (supplier) => supplier.supplierKey === supplierDef.key,
    );
    const fallback = defaults.suppliers.find(
      (supplier) => supplier.supplierKey === supplierDef.key,
    );
    return serializeSupplier(supplierDef, stored || fallback);
  });

  const activeSupplierCount = suppliers.filter((supplier) => supplier.enabled)
    .length;
  const connectedSupplierCount = suppliers.filter(
    (supplier) =>
      supplier.enabled &&
      (supplier.credentialsConfigured || !supplier.needsCredentials),
  ).length;

  return {
    key: moduleDef.key,
    name: moduleDef.name,
    icon: moduleDef.icon,
    kind: moduleDef.kind,
    summary: moduleDef.summary,
    description: moduleDef.description,
    status:
      configDoc?.status === "active"
        ? "active"
        : configDoc?.status === "inactive"
          ? "inactive"
          : defaults.status,
    currency: configDoc?.currency || defaults.currency,
    markup: {
      b2cPercent: finiteNumber(
        configDoc?.markup?.b2cPercent,
        defaults.markup.b2cPercent,
      ),
      b2bPercent: finiteNumber(
        configDoc?.markup?.b2bPercent,
        defaults.markup.b2bPercent,
      ),
      taxPercent: finiteNumber(
        configDoc?.markup?.taxPercent,
        defaults.markup.taxPercent,
      ),
    },
    supplierCount: suppliers.length,
    activeSupplierCount,
    connectedSupplierCount,
    suppliers,
  };
}

function summarizeModules(modules) {
  return {
    totalModules: modules.length,
    activeModules: modules.filter((module) => module.status === "active").length,
    extensionModules: modules.filter((module) => module.kind === "extension")
      .length,
    activeExtensions: modules.filter(
      (module) => module.kind === "extension" && module.status === "active",
    ).length,
    totalSuppliers: modules.reduce(
      (total, module) => total + module.supplierCount,
      0,
    ),
    connectedSuppliers: modules.reduce(
      (total, module) => total + module.connectedSupplierCount,
      0,
    ),
  };
}

export async function getAdminModulesData() {
  await ensureDatabase();

  const docs = await ModuleConfig.find({}).lean();
  const byKey = new Map(docs.map((doc) => [doc.moduleKey, doc]));
  const modules = MODULES.map((moduleDef) =>
    serializeModule(moduleDef, byKey.get(moduleDef.key) || null),
  );

  return { modules, summary: summarizeModules(modules) };
}

export async function getAdminModule(moduleKey) {
  const moduleDef = getModuleDefinition(moduleKey);
  if (!moduleDef) {
    throw new ModuleAdminError("That module doesn't exist.", {
      code: "NOT_FOUND",
      status: 404,
    });
  }

  await ensureDatabase();
  const doc = await ModuleConfig.findOne({ moduleKey }).lean();
  return serializeModule(moduleDef, doc);
}

async function ensureModuleDoc(moduleKey) {
  const moduleDef = getModuleDefinition(moduleKey);
  if (!moduleDef) {
    throw new ModuleAdminError("That module doesn't exist.", {
      code: "NOT_FOUND",
      status: 404,
    });
  }

  await ensureDatabase();

  let doc = await ModuleConfig.findOne({ moduleKey });
  if (!doc) {
    const state = defaultModuleState(moduleDef);
    doc = await ModuleConfig.create({ moduleKey, ...state });
  }

  return { moduleDef, doc };
}

function ensureSupplierSubdoc(doc, supplierDef) {
  let subdoc = doc.suppliers.find(
    (supplier) => supplier.supplierKey === supplierDef.key,
  );
  if (!subdoc) {
    const state = defaultSupplierState(supplierDef);
    doc.suppliers.push({
      ...state,
      credentials: new Map(),
    });
    subdoc = doc.suppliers[doc.suppliers.length - 1];
  }
  return subdoc;
}

export async function updateModule(moduleKey, data) {
  const { moduleDef, doc } = await ensureModuleDoc(moduleKey);

  if (data.status !== undefined) doc.status = data.status;
  if (data.currency !== undefined) doc.currency = data.currency;
  if (data.markup) {
    doc.markup = {
      b2cPercent:
        data.markup.b2cPercent ?? finiteNumber(doc.markup?.b2cPercent),
      b2bPercent:
        data.markup.b2bPercent ?? finiteNumber(doc.markup?.b2bPercent),
      taxPercent: data.markup.taxPercent ?? finiteNumber(doc.markup?.taxPercent),
    };
  }

  await doc.save();
  return serializeModule(moduleDef, doc.toObject());
}

export async function updateSupplier(moduleKey, supplierKey, data) {
  const supplierDef = getSupplierDefinition(moduleKey, supplierKey);
  if (!supplierDef) {
    throw new ModuleAdminError("That supplier doesn't exist.", {
      code: "NOT_FOUND",
      status: 404,
    });
  }

  const { moduleDef, doc } = await ensureModuleDoc(moduleKey);
  const subdoc = ensureSupplierSubdoc(doc, supplierDef);
  const previousEnvironment =
    subdoc.environment === "production" ? "production" : "development";

  if (data.enabled !== undefined) subdoc.enabled = data.enabled;
  if (data.environment !== undefined) subdoc.environment = data.environment;

  let credentialsChanged = false;

  if (data.clearCredentials) {
    clearStoredCredentials(subdoc);
    credentialsChanged = true;
  }

  if (data.credentials && Object.keys(data.credentials).length > 0) {
    for (const [key, value] of Object.entries(data.credentials)) {
      writeStoredCredential(
        subdoc,
        key,
        encryptSecret(value),
      );
    }
    credentialsChanged = true;
  }

  const environmentChanged =
    data.environment !== undefined && data.environment !== previousEnvironment;
  if (credentialsChanged || environmentChanged) {
    subdoc.lastTest = undefined;
    subdoc.markModified("lastTest");
  }

  doc.markModified("suppliers");
  await doc.save();

  return serializeSupplier(supplierDef, subdoc);
}

export async function testSupplierConnection(moduleKey, supplierKey) {
  const supplierDef = getSupplierDefinition(moduleKey, supplierKey);
  if (!supplierDef) {
    throw new ModuleAdminError("That supplier doesn't exist.", {
      code: "NOT_FOUND",
      status: 404,
    });
  }

  const { moduleDef, doc } = await ensureModuleDoc(moduleKey);
  const subdoc = ensureSupplierSubdoc(doc, supplierDef);
  const fields = supplierDef.credentialFields || [];
  const environment =
    subdoc.environment === "production" ? "production" : "development";

  const credentials = {};
  let unreadable = false;
  if (fields.length > 0) {
    try {
      for (const field of fields) {
        const stored = readStoredCredential(subdoc, field.key);
        credentials[field.key] = stored ? decryptSecret(stored) : "";
      }
    } catch {
      unreadable = true;
    }
  }

  const missingFields = fields.filter(
    (field) => field.required !== false && !credentials[field.key],
  );

  let result;
  if (unreadable) {
    result = {
      ok: false,
      status: "failed",
      message:
        "Saved credentials can't be read. Re-enter them to reconnect this supplier.",
    };
  } else if (missingFields.length > 0) {
    result = {
      ok: false,
      status: "failed",
      message: `Add ${missingFields.map((field) => field.label).join(" and ")} before testing the connection.`,
    };
  } else if (fields.length === 0) {
    result = {
      ok: true,
      status: "verified",
      message:
        "No API connection is needed — this supplier runs on your own inventory.",
    };
  } else {
    result = await runSupplierTest(supplierDef.adapter, {
      credentials,
      environment,
      supplierName: supplierDef.name,
    });
  }

  subdoc.lastTest = {
    ok: result.ok,
    status: result.status,
    message: result.message,
    testedAt: new Date(),
  };
  doc.markModified("suppliers");
  await doc.save();

  return {
    supplier: serializeSupplier(supplierDef, subdoc),
    module: serializeModule(moduleDef, doc.toObject()),
  };
}

export function moduleApiErrorResponse(error) {
  if (error instanceof ModuleAdminError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        ...(error.errors ? { errors: error.errors } : {}),
      },
      { status: error.status },
    );
  }

  if (error?.code === 11000) {
    return NextResponse.json(
      { success: false, message: "That module was updated elsewhere. Refresh and try again." },
      { status: 409 },
    );
  }

  console.error("[admin/modules] Request failed:", error);
  return NextResponse.json(
    { success: false, message: "Something went wrong. Please try again." },
    { status: 500 },
  );
}
