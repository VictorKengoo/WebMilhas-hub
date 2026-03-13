import { Router, Response } from "express";
import { supabaseAdmin } from "../../infrastructure/supabase";
import { RequestWithAuth, requireAuth } from "../middleware/auth";

const router = Router();

router.get("/my", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const { data, error } = await supabaseAdmin
    .from("transactions")
    .select(`
      id,
      status,
      proposed_price,
      created_at,
      completed_at,
      listing:listings(
        id,
        title,
        airline,
        listing_type,
        origin_code,
        destination_code,
        price_total,
        seller:profiles!listings_seller_id_fkey(id, display_name, full_name)
      )
    `)
    .eq("buyer_id", req.userId)
    .order("created_at", { ascending: false });
  if (error) return res.status(500).json({ message: error.message });
  return res.json(data ?? []);
});

export default router;
