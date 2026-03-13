import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/db";
import { mapProfileToApi } from "../../infrastructure/mapProfile";
import { optionalAuth, requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";

const router = Router();

router.use(optionalAuth);

function mapBid(b: {
  id: string;
  tripRequestId: string;
  sellerId: string;
  mileageQuantity: number;
  pricePerThousand: number;
  totalPrice: number;
  platformFee: number | null;
  status: string;
  ttlHours: number | null;
  expiresAt: Date;
  createdAt: Date;
  seller?: import("@prisma/client").Profile;
  tripRequest?: unknown;
}) {
  const now = new Date();
  const expiresAt = new Date(b.expiresAt);
  const isExpired = expiresAt < now;
  const timeLeftSeconds = isExpired ? 0 : Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / 1000));
  const base = {
    id: b.id,
    trip_request_id: b.tripRequestId,
    seller_id: b.sellerId,
    mileage_quantity: b.mileageQuantity,
    price_per_thousand: b.pricePerThousand,
    total_price: b.totalPrice,
    platform_fee: b.platformFee,
    status: b.status,
    ttl_hours: b.ttlHours,
    expires_at: b.expiresAt,
    is_expired: isExpired,
    time_left_seconds: timeLeftSeconds,
    created_at: b.createdAt,
  };
  if (b.seller) return { ...base, seller: mapProfileToApi(b.seller) };
  if (b.tripRequest) return { ...base, trip_request: b.tripRequest };
  return base;
}

router.get("/request/:tripRequestId", async (req, res: Response) => {
  const list = await prisma.bid.findMany({
    where: {
      tripRequestId: req.params.tripRequestId,
      status: "pending",
    },
    orderBy: { totalPrice: "asc" },
    include: { seller: true },
  });
  return res.json(list.map(mapBid));
});

const PLATFORM_FEE_RATE = 0.05;

router.get("/preview", (req, res: Response) => {
  const mileageQuantity = Number(req.query.mileage_quantity) || 0;
  const pricePerThousand = Number(req.query.price_per_thousand) || 0;
  if (mileageQuantity <= 0 || pricePerThousand <= 0) {
    return res.status(400).json({
      message: "mileage_quantity e price_per_thousand devem ser positivos",
    });
  }
  const baseCost = (mileageQuantity / 1000) * pricePerThousand;
  const platformFee = baseCost * PLATFORM_FEE_RATE;
  const sellerTotal = baseCost - platformFee;
  const buyerTotal = baseCost;
  return res.json({
    seller_total: sellerTotal,
    platform_fee: platformFee,
    buyer_total: buyerTotal,
    platform_fee_rate: PLATFORM_FEE_RATE,
    effective_milleiro_for_buyer: pricePerThousand,
  });
});

router.get("/my", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const list = await prisma.bid.findMany({
    where: { sellerId: req.userId! },
    orderBy: { createdAt: "desc" },
    include: { tripRequest: true },
  });
  return res.json(list.map((b) => mapBid({ ...b, tripRequest: b.tripRequest })));
});

const createBidSchema = z.object({
  trip_request_id: z.string().min(1).max(128),
  mileage_quantity: z.number().int().positive().max(1_000_000_000),
  price_per_thousand: z.number().positive().max(1e9),
  /** Legado/UI: ignorado para valor final; preço sempre derivado de milhas × milheiro no servidor */
  total_price: z.number().positive().optional(),
  ttl_hours: z.number().int().positive().max(168),
});

router.post("/", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const parsed = createBidSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  /** Comprador paga baseCost; taxa da plataforma é % sobre isso (vendedor recebe baseCost - fee). */
  const baseCost = (parsed.data.mileage_quantity / 1000) * parsed.data.price_per_thousand;
  if (!Number.isFinite(baseCost) || baseCost <= 0) {
    return res.status(400).json({ message: "Valores de milhas/preço inválidos" });
  }
  const platformFee = baseCost * PLATFORM_FEE_RATE;
  const totalPrice = baseCost;
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + parsed.data.ttl_hours);

  const bid = await prisma.bid.create({
    data: {
      sellerId: req.userId!,
      tripRequestId: parsed.data.trip_request_id,
      mileageQuantity: parsed.data.mileage_quantity,
      pricePerThousand: parsed.data.price_per_thousand,
      totalPrice,
      platformFee,
      ttlHours: parsed.data.ttl_hours,
      expiresAt,
    },
  });
  return res.status(201).json({
    id: bid.id,
    trip_request_id: bid.tripRequestId,
    seller_id: bid.sellerId,
    mileage_quantity: bid.mileageQuantity,
    price_per_thousand: bid.pricePerThousand,
    total_price: bid.totalPrice,
    platform_fee: bid.platformFee,
    status: bid.status,
    ttl_hours: bid.ttlHours,
    expires_at: bid.expiresAt,
    created_at: bid.createdAt,
  });
});

const acceptBidSchema = z.object({ bidId: z.string().min(20).max(128) });

router.post("/accept", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const parsedAccept = acceptBidSchema.safeParse(req.body);
  if (!parsedAccept.success) {
    return res.status(400).json({ message: "bidId inválido" });
  }
  const bidId = parsedAccept.data.bidId;

  const bid = await prisma.bid.findUnique({
    where: { id: bidId },
    include: { tripRequest: { select: { buyerId: true } } },
  });
  if (!bid || !bid.tripRequest) {
    return res.status(404).json({ message: "Lance não encontrado" });
  }
  if (bid.tripRequest.buyerId !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        bidId: bid.id,
        tripRequestId: bid.tripRequestId,
        buyerId: req.userId!,
        sellerId: bid.sellerId,
        totalPrice: bid.totalPrice,
        platformFee: bid.platformFee,
      },
    });
    await tx.bid.update({ where: { id: bid.id }, data: { status: "accepted" } });
    await tx.tripRequest.update({ where: { id: bid.tripRequestId }, data: { status: "closed" } });
    await tx.bid.updateMany({
      where: {
        tripRequestId: bid.tripRequestId,
        id: { not: bid.id },
        status: "pending",
      },
      data: { status: "rejected" },
    });
    return created;
  });

  return res.json({
    id: order.id,
    bid_id: order.bidId,
    trip_request_id: order.tripRequestId,
    buyer_id: order.buyerId,
    seller_id: order.sellerId,
    total_price: order.totalPrice,
    platform_fee: order.platformFee,
    status: order.status,
    created_at: order.createdAt,
    updated_at: order.updatedAt,
  });
});

export default router;
