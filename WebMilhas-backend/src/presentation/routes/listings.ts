import { Router, Response } from "express";
import {
  trechoListingSchema,
  milhasListingSchema,
  buildTrechoListingRecord,
  buildMilhasListingRecord,
} from "../../application/schemas/listings";
import { prisma } from "../../infrastructure/db";
import { mapProfileToApi } from "../../infrastructure/mapProfile";
import { requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";

const router = Router();

function mapListingWithSeller(listing: {
  id: string;
  sellerId: string;
  status: string | null;
  listingType: string;
  title: string;
  description: string | null;
  priceTotal: number;
  airline: string;
  originCode: string | null;
  originName: string | null;
  destinationCode: string | null;
  destinationName: string | null;
  departureDate: string | null;
  returnDate: string | null;
  isRoundTrip: boolean | null;
  cabinClass: string | null;
  passengers: number | null;
  mileageQuantity: number | null;
  pricePerMile: number | null;
  viewsCount: number;
  createdAt: Date;
  updatedAt: Date;
  seller: {
    userId: string;
    email: string;
    fullName: string | null;
    displayName: string | null;
    avatarUrl: string | null;
    phone: string | null;
    bio: string | null;
    userType: string;
    reputationScore: number;
    totalReviews: number;
    totalSales: number;
    totalPurchases: number;
    preferredLanguage: string;
    preferredTheme: string;
    preferredMode: string;
    subscriptionPlan: string;
    credits: number;
    lancesBalance: number;
    hasUsedFreeAd: boolean;
    notificationPreferences: string | null;
    createdAt: Date;
    updatedAt: Date;
  };
}) {
  return {
    id: listing.id,
    seller_id: listing.sellerId,
    status: listing.status,
    listing_type: listing.listingType,
    title: listing.title,
    description: listing.description,
    price_total: listing.priceTotal,
    airline: listing.airline,
    origin_code: listing.originCode,
    origin_name: listing.originName,
    destination_code: listing.destinationCode,
    destination_name: listing.destinationName,
    departure_date: listing.departureDate,
    return_date: listing.returnDate,
    is_round_trip: listing.isRoundTrip,
    cabin_class: listing.cabinClass,
    passengers: listing.passengers,
    mileage_quantity: listing.mileageQuantity,
    price_per_mile: listing.pricePerMile,
    price_per_milheiro: listing.pricePerMile != null ? listing.pricePerMile * 1000 : null,
    views_count: listing.viewsCount,
    created_at: listing.createdAt,
    updated_at: listing.updatedAt,
    seller: mapProfileToApi(listing.seller as unknown as import("@prisma/client").Profile),
  };
}

router.get("/filter-options", async (_req, res: Response) => {
  const { airlineAliases } = await import("../../infrastructure/airportsData");
  const allAirlines = Object.keys(airlineAliases);
  const agg = await prisma.listing.aggregate({
    where: { status: "active" },
    _min: { priceTotal: true },
    _max: { priceTotal: true },
  });
  const distinctAirlines = await prisma.listing.findMany({
    where: { status: "active" },
    select: { airline: true },
    distinct: ["airline"],
  });
  return res.json({
    airlines: distinctAirlines.map((r) => r.airline).filter(Boolean).sort(),
    all_airlines: allAirlines,
    min_price: agg._min.priceTotal ?? 0,
    max_price: agg._max.priceTotal ?? 10000,
  });
});

router.get("/", async (req, res: Response) => {
  const status = req.query.status as string | undefined;
  const listingType = req.query.listing_type as string | undefined;
  const sellerId = req.query.seller_id as string | undefined;
  const sortBy = req.query.sort_by as string | undefined;

  const orderBy: { viewsCount?: "desc"; priceTotal?: "asc" | "desc"; createdAt?: "desc" } =
    sortBy === "views"
      ? { viewsCount: "desc" }
      : sortBy === "price_asc"
        ? { priceTotal: "asc" }
        : sortBy === "price_desc"
          ? { priceTotal: "desc" }
          : { createdAt: "desc" };

  const listings = await prisma.listing.findMany({
    where: {
      ...(status && { status }),
      ...(listingType && { listingType }),
      ...(sellerId && { sellerId }),
    },
    orderBy,
    include: { seller: true },
  });

  return res.json(listings.map(mapListingWithSeller));
});

router.get("/seller/:sellerId", async (req, res: Response) => {
  const listings = await prisma.listing.findMany({
    where: { sellerId: req.params.sellerId },
    orderBy: { createdAt: "desc" },
    include: { seller: true },
  });
  return res.json(listings.map(mapListingWithSeller));
});

router.get("/:id", async (req, res: Response) => {
  const listing = await prisma.listing.findUnique({
    where: { id: req.params.id },
    include: { seller: true },
  });
  if (!listing) return res.json(null);
  return res.json(mapListingWithSeller(listing as Parameters<typeof mapListingWithSeller>[0]));
});

router.post("/trecho", requireAuth, async (req: RequestWithAuth, res) => {
  try {
    const parsed = trechoListingSchema.parse(req.body);
    const record = buildTrechoListingRecord(parsed);
    const sellerId = req.userId!;

    const listing = await prisma.listing.create({
      data: {
        sellerId,
        status: "active",
        listingType: "trecho",
        title: record.title ?? "",
        description: record.description,
        priceTotal: record.price_total,
        airline: record.airline,
        cabinClass: record.cabin_class,
        originCode: record.origin_code,
        originName: record.origin_name,
        destinationCode: record.destination_code,
        destinationName: record.destination_name,
        departureDate: record.departure_date,
        returnDate: record.return_date ?? null,
        isRoundTrip: record.is_round_trip ?? false,
        passengers: record.passengers ?? 1,
      },
      include: { seller: true },
    });
    return res.status(201).json({
      id: listing.id,
      ...record,
      seller: mapProfileToApi(listing.seller as import("@prisma/client").Profile),
    });
  } catch (err: unknown) {
    if (err && typeof err === "object" && "name" in err && (err as { name: string }).name === "ZodError") {
      return res.status(400).json({
        message: "Erro de validação",
        errors: (err as { errors: unknown }).errors,
      });
    }
    console.error(err);
    return res.status(500).json({ message: "Erro interno do servidor" });
  }
});

router.post("/milhas", requireAuth, async (req: RequestWithAuth, res) => {
  try {
    const parsed = milhasListingSchema.parse(req.body);
    const record = buildMilhasListingRecord(parsed);
    const sellerId = req.userId!;

    const listing = await prisma.listing.create({
      data: {
        sellerId,
        status: "active",
        listingType: "milhas",
        title: record.title ?? "",
        description: record.description,
        priceTotal: record.price_total,
        airline: record.airline,
        mileageQuantity: record.mileage_quantity,
        pricePerMile: record.price_per_mile ?? null,
      },
      include: { seller: true },
    });
    return res.status(201).json({
      id: listing.id,
      ...record,
      seller: mapProfileToApi(listing.seller as import("@prisma/client").Profile),
    });
  } catch (err: unknown) {
    if (err && typeof err === "object" && "name" in err && (err as { name: string }).name === "ZodError") {
      return res.status(400).json({
        message: "Erro de validação",
        errors: (err as { errors: unknown }).errors,
      });
    }
    console.error(err);
    return res.status(500).json({ message: "Erro interno do servidor" });
  }
});

export default router;
