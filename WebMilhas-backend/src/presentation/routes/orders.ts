import { Router, Response } from "express";
import { z } from "zod";
import { supabaseAdmin } from "../../infrastructure/supabase";
import { RequestWithAuth, optionalAuth, requireAuth } from "../middleware/auth";

const router = Router();

router.use(optionalAuth);

router.get("/my", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const role = (req.query.role as string) || "buyer";
  const column = role === "buyer" ? "buyer_id" : "seller_id";
  const { data, error } = await supabaseAdmin
    .from("orders")
    .select(`
      *,
      trip_request:trip_requests(origin_code, origin_name, destination_code, destination_name, departure_date, passengers),
      buyer:profiles!orders_buyer_id_fkey(id, display_name, full_name, avatar_url),
      seller:profiles!orders_seller_id_fkey(id, display_name, full_name, avatar_url)
    `)
    .eq(column, req.userId)
    .order("created_at", { ascending: false });
  if (error) return res.status(500).json({ message: error.message });
  return res.json(data ?? []);
});

router.get("/:id", async (req, res: Response) => {
  if (!supabaseAdmin) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const { data, error } = await supabaseAdmin
    .from("orders")
    .select(`
      *,
      trip_request:trip_requests(origin_code, origin_name, destination_code, destination_name, departure_date, passengers, return_date, cabin_class),
      buyer:profiles!orders_buyer_id_fkey(id, display_name, full_name, avatar_url),
      seller:profiles!orders_seller_id_fkey(id, display_name, full_name, avatar_url)
    `)
    .eq("id", req.params.id)
    .maybeSingle();
  if (error) return res.status(500).json({ message: error.message });
  return res.json(data);
});

const updateOrderSchema = z.object({
  booking_code: z.string().optional(),
  ticket_pdf_url: z.string().optional(),
  status: z.string().optional(),
  issued_at: z.string().optional(),
  completed_at: z.string().optional(),
});

router.patch("/:id", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const parsed = updateOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const { data: order } = await supabaseAdmin
    .from("orders")
    .select("buyer_id, seller_id")
    .eq("id", req.params.id)
    .single();
  if (!order) return res.status(404).json({ message: "Pedido não encontrado" });
  const o = order as { buyer_id: string; seller_id: string };
  if (o.buyer_id !== req.userId && o.seller_id !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  const { data, error } = await supabaseAdmin
    .from("orders")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .select()
    .single();
  if (error) return res.status(400).json({ message: error.message });
  return res.json(data);
});

export default router;
