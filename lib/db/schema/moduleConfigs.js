import { Schema } from "mongoose";

const supplierConfigSchema = new Schema(
  {
    supplierKey: {
      type: String,
      required: true,
      trim: true,
    },
    enabled: {
      type: Boolean,
      default: false,
    },
    environment: {
      type: String,
      enum: ["development", "production"],
      default: "development",
    },
    credentials: {
      type: Map,
      of: String,
      default: () => new Map(),
    },
    lastTest: {
      ok: { type: Boolean },
      status: {
        type: String,
        enum: ["verified", "attention", "failed"],
      },
      message: { type: String, default: "" },
      testedAt: { type: Date },
    },
  },
  { _id: false },
);

const moduleConfigSchema = new Schema(
  {
    moduleKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "inactive",
    },
    currency: {
      type: String,
      default: "USD",
      uppercase: true,
      trim: true,
    },
    markup: {
      b2cPercent: { type: Number, default: 0, min: 0, max: 100 },
      b2bPercent: { type: Number, default: 0, min: 0, max: 100 },
      taxPercent: { type: Number, default: 0, min: 0, max: 100 },
    },
    suppliers: {
      type: [supplierConfigSchema],
      default: [],
    },
  },
  { timestamps: true },
);

export default moduleConfigSchema;
