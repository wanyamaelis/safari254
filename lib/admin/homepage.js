import "server-only";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { connectToDB, strToObjectId } from "@/lib/db/utilsDB";
import { PropertyType, SafariDestination } from "@/lib/db/models";
import {
  DEFAULT_PROPERTY_TYPES,
  DEFAULT_SAFARI_DESTINATIONS,
} from "@/data/homepage";

export class HomepageAdminError extends Error {
  constructor(
    message,
    { code = "HOMEPAGE_ADMIN_ERROR", status = 400, errors } = {},
  ) {
    super(message);
    this.name = "HomepageAdminError";
    this.code = code;
    this.status = status;
    this.errors = errors;
  }
}

function toPlain(doc) {
  return typeof doc?.toObject === "function" ? doc.toObject() : doc;
}

function finiteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export function serializeDestination(doc) {
  const item = toPlain(doc) || {};
  return {
    id: String(item._id),
    slug: item.slug || "",
    name: item.name || "",
    city: item.city || "",
    country: item.country || "",
    region: item.region || "",
    category: item.category || "",
    badge: item.badge || "",
    image: item.image || "",
    rating: finiteNumber(item.rating),
    ratingLabel: item.ratingLabel || "",
    reviewsCount: finiteNumber(item.reviewsCount),
    startingPrice: finiteNumber(item.startingPrice),
    bestSeason: item.bestSeason || "",
    tagline: item.tagline || "",
    highlights: Array.isArray(item.highlights) ? item.highlights : [],
    verifiedLodges: finiteNumber(item.verifiedLodges),
    order: finiteNumber(item.order),
    isActive: item.isActive !== false,
  };
}

export function serializePropertyType(doc) {
  const item = toPlain(doc) || {};
  return {
    id: String(item._id),
    name: item.name || "",
    count: item.count || "",
    image: item.image || "",
    href: item.href || "/hotels",
    order: finiteNumber(item.order),
    isActive: item.isActive !== false,
  };
}

const COLLECTIONS = {
  destinations: {
    label: "Destination",
    model: SafariDestination,
    cacheTag: "homepageSafariDestinations",
    serialize: serializeDestination,
  },
  "property-types": {
    label: "Property type",
    model: PropertyType,
    cacheTag: "homepagePropertyTypes",
    serialize: serializePropertyType,
  },
};

function getCollectionConfig(collection) {
  if (!Object.prototype.hasOwnProperty.call(COLLECTIONS, collection)) {
    return null;
  }
  return COLLECTIONS[collection];
}

function requireCollectionConfig(collection) {
  const config = getCollectionConfig(collection);
  if (!config) {
    throw new HomepageAdminError("Unknown homepage collection.", {
      code: "UNKNOWN_COLLECTION",
      status: 404,
    });
  }
  return config;
}

async function ensureDatabase() {
  await connectToDB();
  if (mongoose.connection.readyState !== 1) {
    throw new HomepageAdminError(
      "The database is unavailable right now. Try again in a moment.",
      { code: "DB_UNAVAILABLE", status: 503 },
    );
  }
}

function invalidateHomepageCache(tag) {
  try {
    revalidateTag(tag);
  } catch (error) {
    console.warn(`[admin] Could not revalidate ${tag}:`, error?.message);
  }
}

async function assertUnique(collection, data, excludeId) {
  if (collection === "destinations" && typeof data.slug === "string") {
    const filter = { slug: data.slug };
    if (excludeId) {
      filter._id = { $ne: excludeId };
    }
    const existing = await SafariDestination.exists(filter);
    if (existing) {
      throw new HomepageAdminError(
        "A destination with this slug already exists.",
        {
          code: "DUPLICATE_SLUG",
          status: 409,
          errors: { slug: "This slug is already in use. Choose a different one." },
        },
      );
    }
  }

  if (collection === "property-types" && typeof data.name === "string") {
    const normalized = data.name.trim().toLowerCase();
    const docs = await PropertyType.find({}, { name: 1 }).lean();
    const duplicate = docs.find(
      (doc) =>
        String(doc.name || "").trim().toLowerCase() === normalized &&
        (!excludeId || String(doc._id) !== String(excludeId)),
    );
    if (duplicate) {
      throw new HomepageAdminError(
        "A property type with this name already exists.",
        {
          code: "DUPLICATE_NAME",
          status: 409,
          errors: { name: "This name is already in use. Choose a different one." },
        },
      );
    }
  }
}

export async function getAdminHomepageData() {
  await ensureDatabase();

  const [destinationDocs, propertyTypeDocs] = await Promise.all([
    SafariDestination.find({}).sort({ order: 1, createdAt: 1 }).lean(),
    PropertyType.find({}).sort({ order: 1, createdAt: 1 }).lean(),
  ]);

  return {
    destinations: destinationDocs.map(serializeDestination),
    propertyTypes: propertyTypeDocs.map(serializePropertyType),
    fallbackCounts: {
      destinations: DEFAULT_SAFARI_DESTINATIONS.length,
      propertyTypes: DEFAULT_PROPERTY_TYPES.length,
    },
  };
}

export async function listHomepageItems(collection) {
  const config = requireCollectionConfig(collection);
  await ensureDatabase();
  const docs = await config.model
    .find({})
    .sort({ order: 1, createdAt: 1 })
    .lean();
  return docs.map(config.serialize);
}

export async function createHomepageItem(collection, data) {
  const config = requireCollectionConfig(collection);
  await ensureDatabase();
  await assertUnique(collection, data);

  const last = await config.model
    .findOne({}, { order: 1 })
    .sort({ order: -1 })
    .lean();
  const order = finiteNumber(last?.order) + (last ? 1 : 0);

  const created = await config.model.create({ ...data, order });
  invalidateHomepageCache(config.cacheTag);
  return config.serialize(created);
}

export async function updateHomepageItem(collection, id, data) {
  const config = requireCollectionConfig(collection);
  const objectId = strToObjectId(id);
  if (!objectId) {
    throw new HomepageAdminError("That item no longer exists.", {
      code: "NOT_FOUND",
      status: 404,
    });
  }

  await ensureDatabase();

  if (!data || Object.keys(data).length === 0) {
    throw new HomepageAdminError("No changes to save.", {
      code: "EMPTY_UPDATE",
      status: 400,
    });
  }

  await assertUnique(collection, data, objectId);

  const updated = await config.model.findByIdAndUpdate(
    objectId,
    { $set: data },
    { new: true, runValidators: true },
  );
  if (!updated) {
    throw new HomepageAdminError("That item no longer exists.", {
      code: "NOT_FOUND",
      status: 404,
    });
  }

  invalidateHomepageCache(config.cacheTag);
  return config.serialize(updated);
}

export async function deleteHomepageItem(collection, id) {
  const config = requireCollectionConfig(collection);
  const objectId = strToObjectId(id);
  if (!objectId) {
    throw new HomepageAdminError("That item no longer exists.", {
      code: "NOT_FOUND",
      status: 404,
    });
  }

  await ensureDatabase();
  const result = await config.model.deleteOne({ _id: objectId });
  if (!result.deletedCount) {
    throw new HomepageAdminError("That item no longer exists.", {
      code: "NOT_FOUND",
      status: 404,
    });
  }

  invalidateHomepageCache(config.cacheTag);
  return { id: String(objectId) };
}

export async function reorderHomepageItems(collection, ids) {
  const config = requireCollectionConfig(collection);
  await ensureDatabase();

  const existing = await config.model.find({}, { _id: 1 }).lean();
  const existingIds = new Set(existing.map((doc) => String(doc._id)));
  const matches =
    existingIds.size === ids.length && ids.every((id) => existingIds.has(id));

  if (!matches) {
    throw new HomepageAdminError(
      "The list changed since you loaded it. Refresh the page and try again.",
      { code: "STALE_ORDER", status: 409 },
    );
  }

  await config.model.bulkWrite(
    ids.map((id, index) => ({
      updateOne: {
        filter: { _id: strToObjectId(id) },
        update: { $set: { order: index } },
      },
    })),
  );

  invalidateHomepageCache(config.cacheTag);

  const docs = await config.model
    .find({})
    .sort({ order: 1, createdAt: 1 })
    .lean();
  return docs.map(config.serialize);
}

export function homepageApiErrorResponse(error) {
  if (error instanceof HomepageAdminError) {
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
      {
        success: false,
        message: "An item with those details already exists.",
      },
      { status: 409 },
    );
  }

  console.error("[admin/homepage] Request failed:", error);
  return NextResponse.json(
    { success: false, message: "Something went wrong. Please try again." },
    { status: 500 },
  );
}
