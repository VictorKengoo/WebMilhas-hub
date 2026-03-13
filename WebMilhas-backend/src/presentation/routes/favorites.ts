import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/db";
import { mapProfileToApi } from "../../infrastructure/mapProfile";
import { optionalAuth, requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";

const router = Router();

router.use(optionalAuth);

function mapListingWithSeller(listing: {
  id: string;
  sellerId: string;
  status: string | null;
  listingType: string;
  title: string;
  description: string | null;
  priceTotal: number;
  airline: string;
  seller: import("@prisma/client").Profile;
  [key: string]: unknown;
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
    seller: mapProfileToApi(listing.seller),
  };
}

router.get("/", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const list = await prisma.favorite.findMany({
    where: { userId: req.userId! },
    orderBy: { createdAt: "desc" },
    include: {
      listing: { include: { seller: true } },
    },
  });
  return res.json(
    list.map((f) => ({
      id: f.id,
      user_id: f.userId,
      listing_id: f.listingId,
      created_at: f.createdAt,
      listing: mapListingWithSeller(f.listing as Parameters<typeof mapListingWithSeller>[0]),
    }))
  );
});

router.get("/status/:listingId", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const fav = await prisma.favorite.findUnique({
    where: {
      userId_listingId: { userId: req.userId!, listingId: req.params.listingId },
    },
  });
  return res.json(!!fav);
});

const toggleSchema = z.object({
  listingId: z.string(),
  isFavorited: z.boolean(),
});

router.post("/toggle", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const parsed = toggleSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const { listingId, isFavorited } = parsed.data;
  if (isFavorited) {
    await prisma.favorite.deleteMany({
      where: { userId: req.userId!, listingId },
    });
    return res.json({ action: "removed" });
  }
  await prisma.favorite.create({
    data: { userId: req.userId!, listingId },
  });
  return res.json({ action: "added" });
});

export default router;
