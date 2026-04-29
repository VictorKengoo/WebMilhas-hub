import { Router, Response } from "express";
import { prisma } from "../../infrastructure/db";
import { requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";

const router = Router();

router.get("/my", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const list = await prisma.transaction.findMany({
    where: { buyerId: req.userId! },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      listing: {
        select: {
          id: true,
          title: true,
          airline: true,
          listingType: true,
          originCode: true,
          destinationCode: true,
          priceTotal: true,
          seller: { select: { userId: true, displayName: true, fullName: true } },
        },
      },
    },
  });
  return res.json(
    list.map((t) => ({
      id: t.id,
      status: t.status,
      proposed_price: t.proposedPrice,
      created_at: t.createdAt,
      completed_at: t.completedAt,
      listing: t.listing
        ? {
            id: t.listing.id,
            title: t.listing.title,
            airline: t.listing.airline,
            listing_type: t.listing.listingType,
            origin_code: t.listing.originCode,
            destination_code: t.listing.destinationCode,
            price_total: t.listing.priceTotal,
            seller: t.listing.seller
              ? {
                  id: t.listing.seller.userId,
                  display_name: t.listing.seller.displayName,
                  full_name: t.listing.seller.fullName,
                }
              : null,
          }
        : null,
    }))
  );
});

export default router;
