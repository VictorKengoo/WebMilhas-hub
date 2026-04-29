import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/db";
import { requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";
import { AD_STATUS } from "../../application/escrowService";

const router = Router();

const bodySchema = z.object({
  trip_request_id: z.string().min(20).max(128),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(2000).optional(),
});

/** Rate seller after COMPLETED ad — unlocks new ads for buyer */
router.post("/", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const ad = await prisma.tripRequest.findUnique({
    where: { id: parsed.data.trip_request_id },
    select: { buyerId: true, status: true, acceptedBidId: true },
  });
  if (!ad || ad.buyerId !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  if (ad.status !== AD_STATUS.COMPLETED) {
    return res.status(400).json({ message: "Só é possível avaliar após concluir o pedido" });
  }
  const sellerId = ad.acceptedBidId
    ? (await prisma.bid.findUnique({ where: { id: ad.acceptedBidId }, select: { sellerId: true } }))?.sellerId
    : null;
  if (!sellerId) {
    return res.status(400).json({ message: "Vendedor não identificado para este pedido" });
  }
  const existing = await prisma.tripRequestReview.findUnique({
    where: { tripRequestId: parsed.data.trip_request_id },
  });
  if (existing) {
    return res.status(400).json({ message: "Pedido já avaliado" });
  }
  const review = await prisma.tripRequestReview.create({
    data: {
      tripRequestId: parsed.data.trip_request_id,
      buyerId: req.userId!,
      sellerId,
      rating: parsed.data.rating,
      comment: parsed.data.comment ?? null,
    },
  });
  return res.status(201).json({
    id: review.id,
    trip_request_id: review.tripRequestId,
    rating: review.rating,
    created_at: review.createdAt,
  });
});

export default router;
