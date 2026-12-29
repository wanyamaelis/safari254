import { Schema } from "mongoose";

const propertyTypeSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    count: { type: String },
    image: { type: String },
    href: { type: String, default: "/hotels" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  },
);

export default propertyTypeSchema;
