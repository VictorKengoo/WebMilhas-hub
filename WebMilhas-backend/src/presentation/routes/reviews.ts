import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/db";
import { mapProfileToApi } from "../../infrastructure/mapProfile";
import { optionalAuth, requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";

const router = Router();
router.use(optionalAuth);

const cuid = z.string().min(16).max(128);

function stripHtml(s: string) {
  return s.replace(/<[^>]*>/g, "").trim();
}

router.get("/given", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const list = await prisma.review.findMany({
    where: { reviewerId: req.userId! },
    orderBy: { createdAt: "desc" },
    include: {
      listing: { select: { id: true, title: true, airline: true } },
      reviewedUser: true,
      reviewer: true,
    },
  });
  return res.json(
    list.map((r) => ({
      id: r.id,
      listing_id: r.listingId,
      reviewer_id: r.reviewerId,
      reviewed_user_id: r.reviewedUserId,
      rating: r.rating,
      comment: r.comment,
      seller_response: r.sellerResponse,
      created_at: r.createdAt,
      listing: r.listing,
      reviewed_user: mapProfileToApi(r.reviewedUser),
      reviewer: mapProfileToApi(r.reviewer),
    }))
  );
});

router.get("/user/:userId", async (req, res: Response) => {
  const userId = cuid.safeParse(req.params.userId);
  if (!userId.success) return res.status(400).json({ message: "ID inválido" });
  const list = await prisma.review.findMany({
    where: { reviewedUserId: userId.data },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      listing: { select: { id: true, title: true, airline: true } },
      reviewedUser: true,
      reviewer: true,
    },
  });
  return res.json(
    list.map((r) => ({
      id: r.id,
      listing_id: r.listingId,
      reviewer_id: r.reviewerId,
      reviewed_user_id: r.reviewedUserId,
      rating: r.rating,
      comment: r.comment,
      created_at: r.createdAt,
      listing: r.listing,
      reviewed_user: mapProfileToApi(r.reviewedUser),
      reviewer: mapProfileToApi(r.reviewer),
    }))
  );
});

const createReviewSchema = z.object({
  listing_id: cuid,
  reviewed_user_id: cuid,
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

router.post("/", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const parsed = createReviewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const listing = await prisma.listing.findUnique({
    where: { id: parsed.data.listing_id },
    select: { sellerId: true },
  });
  if (!listing || listing.sellerId !== parsed.data.reviewed_user_id) {
    return res.status(400).json({ message: "Anúncio ou vendedor inválido" });
  }
  const comment = parsed.data.comment ? stripHtml(parsed.data.comment).slice(0, 1000) || null : null;
  try {
    const data = await prisma.review.create({
      data: {
        listingId: parsed.data.listing_id,
        reviewedUserId: parsed.data.reviewed_user_id,
        reviewerId: req.userId!,
        rating: parsed.data.rating,
        comment,
      },
    });
    return res.status(201).json(data);
  } catch {
    return res.status(400).json({ message: "Já existe avaliação para este anúncio" });
  }
});

const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().max(1000).optional().nullable(),
});

router.patch("/:id", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const id = cuid.safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ message: "ID inválido" });
  const parsed = updateReviewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const review = await prisma.review.findFirst({
    where: { id: id.data, reviewerId: req.userId! },
  });
  if (!review) return res.status(403).json({ message: "Não autorizado" });
  const updates: { rating?: number; comment?: string | null } = {};
  if (parsed.data.rating !== undefined) updates.rating = parsed.data.rating;
  if (parsed.data.comment !== undefined) {
    updates.comment = parsed.data.comment == null ? null : stripHtml(parsed.data.comment).slice(0, 1000) || null;
  }
  const data = await prisma.review.update({ where: { id: id.data }, data: updates });
  return res.json(data);
});

export default router;
