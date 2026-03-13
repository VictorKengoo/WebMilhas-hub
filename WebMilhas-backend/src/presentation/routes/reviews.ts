import { Router, Response } from "express";
import { z } from "zod";
import { supabaseAdmin } from "../../infrastructure/supabase";
import { RequestWithAuth, optionalAuth, requireAuth } from "../middleware/auth";

const router = Router();

router.use(optionalAuth);

router.get("/given", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const { data, error } = await supabaseAdmin
    .from("reviews")
    .select(`
      *,
      listing:listings(id, title, airline),
      reviewed_user:profiles!reviews_reviewed_user_id_fkey(id, display_name, full_name, avatar_url),
      reviewer:profiles!reviews_reviewer_id_fkey(id, display_name, full_name, avatar_url)
    `)
    .eq("reviewer_id", req.userId)
    .order("created_at", { ascending: false });
  if (error) return res.status(500).json({ message: error.message });
  return res.json(data ?? []);
});

router.get("/user/:userId", async (req, res: Response) => {
  if (!supabaseAdmin) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const { data, error } = await supabaseAdmin
    .from("reviews")
    .select(`
      *,
      listing:listings(id, title, airline),
      reviewed_user:profiles!reviews_reviewed_user_id_fkey(id, display_name, full_name, avatar_url),
      reviewer:profiles!reviews_reviewer_id_fkey(id, display_name, full_name, avatar_url)
    `)
    .eq("reviewed_user_id", req.params.userId)
    .order("created_at", { ascending: false });
  if (error) return res.status(500).json({ message: error.message });
  return res.json(data ?? []);
});

const createReviewSchema = z.object({
  listing_id: z.string().uuid(),
  reviewed_user_id: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

router.post("/", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const parsed = createReviewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const comment = parsed.data.comment?.replace(/<[^>]*>/g, "").trim() || null;
  const { data, error } = await supabaseAdmin
    .from("reviews")
    .insert({
      listing_id: parsed.data.listing_id,
      reviewed_user_id: parsed.data.reviewed_user_id,
      reviewer_id: req.userId,
      rating: parsed.data.rating,
      comment,
    })
    .select()
    .single();
  if (error) return res.status(400).json({ message: error.message });
  return res.status(201).json(data);
});

const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().max(1000).optional().nullable(),
});

router.patch("/:id", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const parsed = updateReviewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const { data: review } = await supabaseAdmin
    .from("reviews")
    .select("reviewer_id")
    .eq("id", req.params.id)
    .single();
  if (!review || (review as { reviewer_id: string }).reviewer_id !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  const updates: { rating?: number; comment?: string | null } = {};
  if (parsed.data.rating !== undefined) updates.rating = parsed.data.rating;
  if (parsed.data.comment !== undefined) updates.comment = parsed.data.comment;
  const { data, error } = await supabaseAdmin
    .from("reviews")
    .update(updates)
    .eq("id", req.params.id)
    .select()
    .single();
  if (error) return res.status(400).json({ message: error.message });
  return res.json(data);
});

export default router;
