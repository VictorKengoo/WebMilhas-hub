import { Response, NextFunction } from "express";
import { prisma } from "../../infrastructure/db";
import type { RequestWithAuth } from "./auth";
import { AD_STATUS } from "../../application/escrowService";

/**
 * Blocks creating a new Ad if buyer has a COMPLETED ad without TripRequestReview (must rate seller).
 */
export async function requireBuyerCanCreateAd(req: RequestWithAuth, res: Response, next: NextFunction) {
  if (!req.userId) {
    return res.status(401).json({ message: "Não autenticado" });
  }
  const pending = await prisma.tripRequest.findFirst({
    where: {
      buyerId: req.userId,
      status: AD_STATUS.COMPLETED,
      tripReview: null,
    },
    select: { id: true },
  });
  if (pending) {
    return res.status(403).json({
      code: "RATING_REQUIRED",
      message:
        "Você precisa avaliar o vendedor no pedido concluído antes de publicar um novo pedido.",
      trip_request_id: pending.id,
    });
  }
  next();
}
