import { z } from "zod";

const cabinClassSchema = z
  .enum(["economy", "premium_economy", "business", "first"])
  .default("economy");

const iataSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{3}$/, "Use a 3-letter IATA airport code");

const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a YYYY-MM-DD date")
  .refine(
    (value) => !Number.isNaN(new Date(`${value}T00:00:00.000Z`).getTime()),
    "Use a valid date",
  );

const booleanishSchema = z.preprocess((value) => {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "string") {
    return ["true", "1", "on", "yes"].includes(value.toLowerCase());
  }
  return value;
}, z.boolean().optional());

const searchFields = {
  origin: iataSchema,
  destination: iataSchema,
  departureDate: isoDateSchema,
  adults: z.coerce.number().int().min(1).max(9).default(1),
  children: z.coerce.number().int().min(0).max(8).default(0),
  infants: z.coerce.number().int().min(0).max(4).default(0),
  cabinClass: cabinClassSchema,
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, "Use a 3-letter currency code")
    .default("USD"),
  directOnly: booleanishSchema,
};

function refineSearch(data, ctx) {
  if (data.origin === data.destination) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["destination"],
      message: "Origin and destination must be different",
    });
  }
  if (data.adults + data.children + data.infants > 9) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["adults"],
      message: "A maximum of 9 travellers is supported",
    });
  }
  if (data.infants > data.adults) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["infants"],
      message: "Each infant must be accompanied by an adult",
    });
  }
}

export const liveFlightSearchSchema = z
  .object(searchFields)
  .superRefine(refineSearch);

export const liveFlightPriceSchema = z
  .object({
    offerId: z.string().trim().min(3).max(200),
    source: z.enum(["safari254", "duffel"]),
    currency: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}$/)
      .optional(),
    search: liveFlightSearchSchema.optional(),
    itinerarySignature: z.string().trim().max(600).optional(),
  })
  .strict();

const passengerSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .regex(/^[A-Za-z][A-Za-z' -]*$/, "Enter a valid first name"),
  lastName: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .regex(/^[A-Za-z][A-Za-z' -]*$/, "Enter a valid last name"),
  type: z.enum(["ADT", "CHD", "INF"]),
  dateOfBirth: isoDateSchema.optional(),
  gender: z.enum(["M", "F"]).optional(),
  nationality: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/)
    .optional(),
  passportNumber: z.string().trim().min(4).max(20).optional(),
});

export const liveFlightReserveSchema = z
  .object({
    ...searchFields,
    offerId: z.string().trim().min(3).max(200),
    source: z.enum(["safari254", "duffel"]),
    itinerarySignature: z.string().trim().max(600).optional(),
    passengers: z.array(passengerSchema).min(1).max(9),
    contact: z.object({
      email: z.string().trim().email().max(254),
      phone: z
        .string()
        .trim()
        .min(7)
        .max(20)
        .regex(/^[+0-9 ()-]+$/, "Enter a valid phone number"),
    }),
  })
  .strict()
  .superRefine((data, ctx) => {
    refineSearch(data, ctx);
    const counts = { ADT: 0, CHD: 0, INF: 0 };
    data.passengers.forEach((passenger) => {
      counts[passenger.type] += 1;
    });
    if (
      counts.ADT !== data.adults ||
      counts.CHD !== data.children ||
      counts.INF !== data.infants
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["passengers"],
        message:
          "Passenger details must match the number of adults, children and infants searched",
      });
    }
  });

export const liveFlightTicketSchema = z
  .object({
    orderId: z.string().trim().regex(/^[a-f\d]{24}$/i, "Invalid reservation id"),
  })
  .strict();

export function formatZodErrors(error) {
  const errors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}
