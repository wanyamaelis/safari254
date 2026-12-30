import { Schema } from "mongoose";

const orderPassengerSchema = new Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    type: { type: String, enum: ["ADT", "CHD", "INF"], required: true },
    dateOfBirth: { type: String },
    gender: { type: String, enum: ["M", "F"] },
    nationality: { type: String },
    passportNumber: { type: String },
  },
  { _id: false },
);

const pnrCommandSchema = new Schema(
  {
    command: { type: String, required: true },
    description: { type: String },
    elementType: { type: String },
  },
  { _id: false },
);

const perPassengerPriceSchema = new Schema(
  {
    type: { type: String, enum: ["ADT", "CHD", "INF"], required: true },
    baseFare: { type: Number, required: true },
    taxes: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { _id: false },
);

const flightOrderSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    source: { type: String, enum: ["safari254", "duffel"], required: true },
    offerId: { type: String, required: true },
    cabinClass: {
      type: String,
      enum: ["economy", "premium_economy", "business", "first"],
      required: true,
    },
    flightCode: { type: String, required: true },
    departureDate: { type: Date, required: true },
    itinerary: { type: Schema.Types.Mixed, required: true },
    passengers: [orderPassengerSchema],
    contact: {
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },
    pnrLocator: { type: String, required: true, unique: true },
    pnrCommands: [pnrCommandSchema],
    price: {
      baseFare: { type: Number, required: true },
      taxes: { type: Number, required: true },
      total: { type: Number, required: true },
      currency: { type: String, required: true, default: "USD" },
      perPassenger: [perPassengerPriceSchema],
    },
    status: {
      type: String,
      enum: ["reserved", "issuing", "ticketed", "cancelled", "expired"],
      default: "reserved",
      index: true,
    },
    holdExpiresAt: { type: Date, required: true },
    tickets: { type: Schema.Types.Mixed },
    ticketNumbers: [{ type: String }],
    issuedAt: { type: Date },
  },
  { timestamps: true },
);

flightOrderSchema.index({ userId: 1, createdAt: -1 });

export default flightOrderSchema;
