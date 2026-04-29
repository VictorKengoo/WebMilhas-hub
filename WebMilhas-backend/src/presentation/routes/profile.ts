import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/db";
import { mapProfileToApi } from "../../infrastructure/mapProfile";
import { optionalAuth, requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";

const router = Router();

router.use(optionalAuth);

const sellersQuerySchema = z.object({
  sort: z.enum(["rating", "sales", "reviews", "active"]).optional(),
});

router.get("/sellers", async (req, res: Response) => {
  const parsed = sellersQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ message: "Parâmetros inválidos" });
  }
  const sort = parsed.data.sort ?? "rating";
  const orderBy =
    sort === "sales"
      ? { totalSales: "desc" as const }
      : sort === "reviews"
        ? { totalReviews: "desc" as const }
        : sort === "active"
          ? { updatedAt: "desc" as const }
          : { reputationScore: "desc" as const };

  const sellers = await prisma.profile.findMany({
    where: { preferredMode: "seller" },
    orderBy,
    take: 60,
    include: {
      listings: {
        where: { status: "active" },
        select: { id: true },
      },
    },
  });

  return res.json(
    sellers.map((seller) => ({
      ...mapProfileToApi(seller),
      active_listings_count: seller.listings.length,
    }))
  );
});

router.get("/:id", async (req, res: Response) => {
  const profile = await prisma.profile.findUnique({
    where: { userId: req.params.id },
  });
  if (!profile) return res.json(null);
  return res.json(mapProfileToApi(profile));
});

const updateProfileSchema = z.object({
  full_name: z.string().max(100).optional(),
  display_name: z.string().max(50).optional(),
  bio: z.string().max(500).optional(),
  phone: z.string().max(20).optional(),
  avatar_url: z.string().url().optional().nullable(),
  preferred_language: z.enum(["pt-BR", "en-US"]).optional(),
  preferred_theme: z.enum(["light", "dark", "system"]).optional(),
  preferred_mode: z.enum(["buyer", "seller"]).optional(),
  notification_preferences: z
    .object({
      email: z.boolean().optional(),
      push: z.boolean().optional(),
      sms: z.boolean().optional(),
    })
    .optional(),
});

router.patch("/me", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const data: Record<string, unknown> = {};
  if (parsed.data.full_name !== undefined) data.fullName = parsed.data.full_name;
  if (parsed.data.display_name !== undefined) data.displayName = parsed.data.display_name;
  if (parsed.data.bio !== undefined) data.bio = parsed.data.bio;
  if (parsed.data.phone !== undefined) data.phone = parsed.data.phone;
  if (parsed.data.avatar_url !== undefined) data.avatarUrl = parsed.data.avatar_url;
  if (parsed.data.preferred_language !== undefined) data.preferredLanguage = parsed.data.preferred_language;
  if (parsed.data.preferred_theme !== undefined) data.preferredTheme = parsed.data.preferred_theme;
  if (parsed.data.preferred_mode !== undefined) data.preferredMode = parsed.data.preferred_mode;
  if (parsed.data.notification_preferences !== undefined)
    data.notificationPreferences = JSON.stringify(parsed.data.notification_preferences);

  const profile = await prisma.profile.update({
    where: { userId: req.userId! },
    data: data as Parameters<typeof prisma.profile.update>[0]["data"],
  });
  return res.json(mapProfileToApi(profile));
});

export default router;
