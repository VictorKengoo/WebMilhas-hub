import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/db";
import { mapProfileToApi } from "../../infrastructure/mapProfile";
import { optionalAuth, requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";
import {
  placeBid,
  acceptBid,
  switchSeller,
  completeAd,
  AD_STATUS,
  BID_STATUS,
  TOKEN_STATUS,
} from "../../application/escrowService";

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
  tokenTransaction?: { status: string } | null;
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
    token_status: b.tokenTransaction?.status ?? null,
  };
  if (b.seller) return { ...base, seller: mapProfileToApi(b.seller) };
  if (b.tripRequest) return { ...base, trip_request: b.tripRequest };
  return base;
}

router.get("/request/:tripRequestId", async (req, res: Response) => {
  const list = await prisma.bid.findMany({
    where: {
      tripRequestId: req.params.tripRequestId,
      status: { in: [BID_STATUS.PENDING, BID_STATUS.NEGOTIATION_ACTIVE, BID_STATUS.NEGOTIATION_SUPERSEDED] },
    },
    orderBy: { totalPrice: "asc" },
    include: { seller: true, tokenTransaction: { select: { status: true } } },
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
    include: { tripRequest: true, tokenTransaction: { select: { status: true } } },
  });
  return res.json(list.map((b) => mapBid({ ...b, tripRequest: b.tripRequest })));
});

const createBidSchema = z.object({
  trip_request_id: z.string().min(1).max(128),
  mileage_quantity: z.number().int().positive().max(1_000_000_000),
  price_per_thousand: z.number().positive().max(1e9),
  total_price: z.number().positive().optional(),
  ttl_hours: z.number().int().positive().max(168),
});

router.post("/", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const parsed = createBidSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  try {
    const { bid, tokenTransaction } = await placeBid({
      sellerId: req.userId!,
      tripRequestId: parsed.data.trip_request_id,
      mileageQuantity: parsed.data.mileage_quantity,
      pricePerThousand: parsed.data.price_per_thousand,
      ttlHours: parsed.data.ttl_hours,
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
      token_status: tokenTransaction.status,
    });
  } catch (e) {
    const msg = (e as Error).message;
    if (msg === "AD_NOT_OPEN") return res.status(400).json({ message: "Pedido não está aberto para lances" });
    if (msg === "BUYER_CANNOT_BID") return res.status(400).json({ message: "Comprador não pode dar lance no próprio pedido" });
    if (msg === "ALREADY_BIDDING") return res.status(400).json({ message: "Você já tem lance pendente neste pedido" });
    if (msg === "INSUFFICIENT_TOKENS") return res.status(400).json({ message: "Saldo de tokens insuficiente (1 necessário)" });
    if (msg === "INVALID_PRICING") return res.status(400).json({ message: "Valores inválidos" });
    throw e;
  }
});

const acceptBidSchema = z.object({ bidId: z.string().min(20).max(128) });

router.post("/accept", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const parsedAccept = acceptBidSchema.safeParse(req.body);
  if (!parsedAccept.success) {
    return res.status(400).json({ message: "bidId inválido" });
  }
  try {
    const { order, chat } = await acceptBid({
      buyerId: req.userId!,
      bidId: parsedAccept.data.bidId,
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
      negotiation_chat_id: chat.id,
    });
  } catch (e) {
    const msg = (e as Error).message;
    if (msg === "BID_NOT_FOUND") return res.status(404).json({ message: "Lance não encontrado" });
    if (msg === "FORBIDDEN") return res.status(403).json({ message: "Não autorizado" });
    if (msg === "AD_NOT_OPEN") return res.status(400).json({ message: "Pedido não está aberto para aceite" });
    if (msg === "TOKEN_NOT_IN_ESCROW") return res.status(400).json({ message: "Token do lance não está em escrow" });
    throw e;
  }
});

const switchSchema = z.object({ newBidId: z.string().min(20).max(128) });

router.post("/switch-seller", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const parsed = switchSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "newBidId inválido" });
  try {
    const { order, chat } = await switchSeller({
      buyerId: req.userId!,
      newBidId: parsed.data.newBidId,
    });
    return res.json({
      order_id: order.id,
      negotiation_chat_id: chat.id,
    });
  } catch (e) {
    const msg = (e as Error).message;
    if (msg === "BID_NOT_FOUND") return res.status(404).json({ message: "Lance não encontrado" });
    if (msg === "FORBIDDEN") return res.status(403).json({ message: "Não autorizado" });
    if (msg === "AD_NOT_IN_NEGOTIATION") return res.status(400).json({ message: "Pedido não está em negociação" });
    if (msg === "NEW_BID_NOT_IN_ESCROW") return res.status(400).json({ message: "Novo lance sem token em escrow" });
    if (msg === "INVALID_SWITCH") return res.status(400).json({ message: "Troca de vendedor inválida" });
    throw e;
  }
});

const completeSchema = z.object({ tripRequestId: z.string().min(20).max(128) });

router.post("/complete-ad", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const parsed = completeSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "tripRequestId inválido" });
  try {
    await completeAd({ buyerId: req.userId!, tripRequestId: parsed.data.tripRequestId });
    return res.json({ ok: true, trip_request_id: parsed.data.tripRequestId, status: AD_STATUS.COMPLETED });
  } catch (e) {
    const msg = (e as Error).message;
    if (msg === "AD_NOT_FOUND") return res.status(404).json({ message: "Pedido não encontrado" });
    if (msg === "FORBIDDEN") return res.status(403).json({ message: "Não autorizado" });
    if (msg === "AD_ALREADY_RESOLVED") return res.status(400).json({ message: "Pedido já resolvido" });
    throw e;
  }
});

export default router;
