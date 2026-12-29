import "server-only";
import { unstable_cache } from "next/cache";
import mongoose from "mongoose";
import { PropertyType, SafariDestination } from "../db/models";
import {
  DEFAULT_PROPERTY_TYPES,
  DEFAULT_SAFARI_DESTINATIONS,
} from "../../data/homepage";

async function fetchSafariDestinations() {
  try {
    if (mongoose.connection.readyState !== 1) {
      return DEFAULT_SAFARI_DESTINATIONS;
    }
    const docs = await SafariDestination.find({ isActive: true })
      .sort({ order: 1 })
      .lean();

    if (!docs.length) return DEFAULT_SAFARI_DESTINATIONS;

    return docs.map((doc) => ({
      id: doc.slug,
      name: doc.name,
      city: doc.city,
      country: doc.country,
      region: doc.region,
      category: doc.category,
      badge: doc.badge,
      image: doc.image,
      rating: doc.rating,
      ratingLabel: doc.ratingLabel,
      reviewsCount: doc.reviewsCount,
      startingPrice: doc.startingPrice,
      bestSeason: doc.bestSeason,
      tagline: doc.tagline,
      highlights: doc.highlights ?? [],
      verifiedLodges: doc.verifiedLodges,
    }));
  } catch (err) {
    console.warn(
      "Failed to fetch homepage safari destinations, using defaults:",
      err.message,
    );
    return DEFAULT_SAFARI_DESTINATIONS;
  }
}

async function fetchPropertyTypes() {
  try {
    if (mongoose.connection.readyState !== 1) {
      return DEFAULT_PROPERTY_TYPES;
    }
    const docs = await PropertyType.find({ isActive: true })
      .sort({ order: 1 })
      .lean();

    if (!docs.length) return DEFAULT_PROPERTY_TYPES;

    return docs.map((doc) => ({
      name: doc.name,
      count: doc.count,
      image: doc.image,
      href: doc.href || "/hotels",
    }));
  } catch (err) {
    console.warn(
      "Failed to fetch homepage property types, using defaults:",
      err.message,
    );
    return DEFAULT_PROPERTY_TYPES;
  }
}

export async function getHomepageSafariDestinations() {
  return unstable_cache(fetchSafariDestinations, ["homepageSafariDestinations"], {
    tags: ["homepageSafariDestinations"],
    revalidate: 600,
  })();
}

export async function getHomepagePropertyTypes() {
  return unstable_cache(fetchPropertyTypes, ["homepagePropertyTypes"], {
    tags: ["homepagePropertyTypes"],
    revalidate: 600,
  })();
}
