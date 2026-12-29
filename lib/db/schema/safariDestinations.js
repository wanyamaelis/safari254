import { Schema } from "mongoose";

const safariDestinationSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    city: { type: String, required: true },
    country: { type: String, required: true },
    region: { type: String },
    category: { type: String },
    badge: { type: String },
    image: { type: String },
    rating: { type: Number },
    ratingLabel: { type: String },
    reviewsCount: { type: Number },
    startingPrice: { type: Number },
    bestSeason: { type: String },
    tagline: { type: String },
    highlights: [{ type: String }],
    verifiedLodges: { type: Number },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  },
);

export default safariDestinationSchema;
