import { z } from "zod";

export const baseTrechoSchema = z.object({
  listing_type: z.literal("trecho"),
  title: z.string().max(200).optional().default(""),
  description: z.string().max(2000).optional().nullable(),
  price_total: z.number().positive(),
  airline: z.string().min(1),
  cabin_class: z.enum(["economy", "premium_economy", "business", "first"]),
  origin_code: z.string().min(3).max(10),
  origin_name: z.string().min(1).max(100),
  destination_code: z.string().min(3).max(10),
  destination_name: z.string().min(1).max(100),
  departure_date: z.string().min(1),
  return_date: z.string().optional().nullable(),
  is_round_trip: z.boolean(),
  passengers: z.number().int().min(1).max(9),
});

export const trechoListingSchema = baseTrechoSchema.refine(
  (data) => {
    if (data.is_round_trip && data.return_date) {
      return new Date(data.return_date) > new Date(data.departure_date);
    }
    return true;
  },
  {
    message: "Data de volta deve ser posterior à data de ida",
    path: ["return_date"],
  }
);

export const milhasListingSchema = z.object({
  listing_type: z.literal("milhas"),
  title: z.string().max(200).optional().default(""),
  description: z.string().max(2000).optional().nullable(),
  price_total: z.number().positive(),
  airline: z.string().min(1),
  mileage_quantity: z.number().int().positive(),
});

export type TrechoListingInput = z.infer<typeof trechoListingSchema>;
export type MilhasListingInput = z.infer<typeof milhasListingSchema>;

const sanitizeText = (text: string | null | undefined): string | null => {
  if (!text) return null;
  return text.replace(/<[^>]*>/g, "").trim();
};

export const buildTrechoListingRecord = (data: TrechoListingInput) => {
  const sanitizedTitle =
    sanitizeText(data.title) ||
    `${data.origin_code} → ${data.destination_code}`;
  const sanitizedDescription = sanitizeText(data.description);

  return {
    listing_type: "trecho" as const,
    title: sanitizedTitle,
    description: sanitizedDescription,
    price_total: data.price_total,
    airline: data.airline,
    cabin_class: data.cabin_class,
    origin_code: data.origin_code,
    origin_name: data.origin_name,
    destination_code: data.destination_code,
    destination_name: data.destination_name,
    departure_date: data.departure_date,
    return_date: data.is_round_trip ? data.return_date : null,
    is_round_trip: data.is_round_trip,
    passengers: data.passengers,
    status: "active" as const,
  };
};

export const buildMilhasListingRecord = (data: MilhasListingInput) => {
  const sanitizedTitle =
    sanitizeText(data.title) ||
    `${data.mileage_quantity.toLocaleString()} milhas ${data.airline}`;
  const sanitizedDescription = sanitizeText(data.description);
  const pricePerMile =
    (data.price_total / data.mileage_quantity) * 1000;

  return {
    listing_type: "milhas" as const,
    title: sanitizedTitle,
    description: sanitizedDescription,
    price_total: data.price_total,
    airline: data.airline,
    mileage_quantity: data.mileage_quantity,
    price_per_mile: pricePerMile,
    status: "active" as const,
  };
};

