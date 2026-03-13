import { Router, Response } from "express";
import { supabaseAdmin } from "../../infrastructure/supabase";
import { RequestWithAuth, requireAuth } from "../middleware/auth";

const router = Router();

router.get("/", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const { data, error } = await supabaseAdmin
    .from("notifications")
    .select("*")
    .eq("user_id", req.userId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) return res.status(500).json({ message: error.message });
  return res.json(data ?? []);
});

router.get("/unread-count", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const { count, error } = await supabaseAdmin
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", req.userId)
    .eq("is_read", false);
  if (error) return res.status(500).json({ message: error.message });
  return res.json({ count: count ?? 0 });
});

router.post("/:id/read", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const { data: notif } = await supabaseAdmin
    .from("notifications")
    .select("user_id")
    .eq("id", req.params.id)
    .single();
  if (!notif || (notif as { user_id: string }).user_id !== req.userId) {
    return res.status(404).json({ message: "Não encontrado" });
  }
  const { error } = await supabaseAdmin
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("id", req.params.id);
  if (error) return res.status(500).json({ message: error.message });
  return res.status(204).send();
});

router.post("/read-all", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const { error } = await supabaseAdmin
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("user_id", req.userId)
    .eq("is_read", false);
  if (error) return res.status(500).json({ message: error.message });
  return res.status(204).send();
});

export default router;
