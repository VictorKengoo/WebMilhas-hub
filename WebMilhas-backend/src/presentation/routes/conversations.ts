import { Router, Response } from "express";
import { z } from "zod";
import { supabaseAdmin } from "../../infrastructure/supabase";
import { RequestWithAuth, optionalAuth, requireAuth } from "../middleware/auth";

const router = Router();

router.use(optionalAuth);

router.get("/", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const { data: conversations, error } = await supabaseAdmin
    .from("conversations")
    .select(`
      id,
      listing_id,
      buyer_id,
      seller_id,
      created_at,
      last_message_at,
      listing:listings(id, title, price_total, listing_type, origin_code, destination_code, airline)
    `)
    .or(`buyer_id.eq.${req.userId},seller_id.eq.${req.userId}`)
    .order("last_message_at", { ascending: false, nullsFirst: false });
  if (error) return res.status(500).json({ message: error.message });
  if (!conversations?.length) return res.json([]);

  const otherUserIds = [
    ...new Set(
      conversations.map((c: { buyer_id: string; seller_id: string }) =>
        c.buyer_id === req.userId ? c.seller_id : c.buyer_id
      )
    ),
  ];
  const convIds = conversations.map((c: { id: string }) => c.id);

  const [profilesResult, messagesResult, unreadResult] = await Promise.all([
    supabaseAdmin
      .from("profiles")
      .select("id, display_name, full_name, avatar_url")
      .in("id", otherUserIds),
    supabaseAdmin
      .from("messages")
      .select("conversation_id, content, created_at, sender_id")
      .in("conversation_id", convIds)
      .order("created_at", { ascending: false }),
    supabaseAdmin
      .from("messages")
      .select("conversation_id")
      .in("conversation_id", convIds)
      .eq("is_read", false)
      .neq("sender_id", req.userId!),
  ]);

  const profileMap = new Map((profilesResult.data || []).map((p: { id: string }) => [p.id, p]));
  const lastMessageMap = new Map<string, { content: string; created_at: string; sender_id: string }>();
  for (const msg of messagesResult.data || []) {
    const m = msg as { conversation_id: string; content: string; created_at: string; sender_id: string };
    if (!lastMessageMap.has(m.conversation_id)) lastMessageMap.set(m.conversation_id, m);
  }
  const unreadCountMap = new Map<string, number>();
  for (const msg of unreadResult.data || []) {
    const m = msg as { conversation_id: string };
    unreadCountMap.set(m.conversation_id, (unreadCountMap.get(m.conversation_id) || 0) + 1);
  }

  const result = conversations.map((conv: Record<string, unknown>) => {
    const otherUserId =
      conv.buyer_id === req.userId ? (conv.seller_id as string) : (conv.buyer_id as string);
    return {
      ...conv,
      other_user: profileMap.get(otherUserId) || {
        id: otherUserId,
        display_name: null,
        full_name: null,
        avatar_url: null,
      },
      last_message: lastMessageMap.get(conv.id as string),
      unread_count: unreadCountMap.get(conv.id as string) || 0,
    };
  });
  return res.json(result);
});

router.get("/:id", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const { data, error } = await supabaseAdmin
    .from("conversations")
    .select(`
      id,
      listing_id,
      buyer_id,
      seller_id,
      created_at,
      listing:listings(id, title, price_total, listing_type, origin_code, destination_code, airline, seller_id)
    `)
    .eq("id", req.params.id)
    .single();
  if (error || !data) return res.status(404).json({ message: "Conversa não encontrada" });
  const conv = data as { buyer_id: string; seller_id: string };
  if (conv.buyer_id !== req.userId && conv.seller_id !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  const otherUserId = conv.buyer_id === req.userId ? conv.seller_id : conv.buyer_id;
  const { data: otherUser } = await supabaseAdmin
    .from("profiles")
    .select("id, display_name, full_name, avatar_url")
    .eq("id", otherUserId)
    .single();
  return res.json({ ...data, other_user: otherUser });
});

router.get("/:id/messages", async (req, res: Response) => {
  if (!supabaseAdmin) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const { data, error } = await supabaseAdmin
    .from("messages")
    .select("*")
    .eq("conversation_id", req.params.id)
    .order("created_at", { ascending: true });
  if (error) return res.status(500).json({ message: error.message });
  return res.json(data ?? []);
});

const sendMessageSchema = z.object({
  conversationId: z.string().uuid(),
  content: z.string().min(1),
});

router.post("/messages", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const parsed = sendMessageSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const { data: conv } = await supabaseAdmin
    .from("conversations")
    .select("buyer_id, seller_id")
    .eq("id", parsed.data.conversationId)
    .single();
  if (!conv) return res.status(404).json({ message: "Conversa não encontrada" });
  const c = conv as { buyer_id: string; seller_id: string };
  if (c.buyer_id !== req.userId && c.seller_id !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  const { data, error } = await supabaseAdmin
    .from("messages")
    .insert({
      conversation_id: parsed.data.conversationId,
      sender_id: req.userId,
      content: parsed.data.content,
    })
    .select()
    .single();
  if (error) return res.status(400).json({ message: error.message });
  return res.status(201).json(data);
});

const startConversationSchema = z.object({
  listingId: z.string().uuid(),
  sellerId: z.string().uuid(),
});

router.post("/start", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const parsed = startConversationSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const { data: existing } = await supabaseAdmin
    .from("conversations")
    .select("id")
    .eq("listing_id", parsed.data.listingId)
    .eq("buyer_id", req.userId)
    .eq("seller_id", parsed.data.sellerId)
    .maybeSingle();
  if (existing) return res.json({ id: (existing as { id: string }).id, isNew: false });
  const { data, error } = await supabaseAdmin
    .from("conversations")
    .insert({
      listing_id: parsed.data.listingId,
      buyer_id: req.userId,
      seller_id: parsed.data.sellerId,
    })
    .select()
    .single();
  if (error) return res.status(400).json({ message: error.message });
  return res.status(201).json({ id: (data as { id: string }).id, isNew: true });
});

router.post("/:id/read", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const { error } = await supabaseAdmin
    .from("messages")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("conversation_id", req.params.id)
    .neq("sender_id", req.userId!)
    .eq("is_read", false);
  if (error) return res.status(500).json({ message: error.message });
  return res.status(204).send();
});

const editMessageSchema = z.object({
  content: z.string().min(1),
});

router.patch("/messages/:messageId", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const parsed = editMessageSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const { data: msg } = await supabaseAdmin
    .from("messages")
    .select("sender_id")
    .eq("id", req.params.messageId)
    .single();
  if (!msg || (msg as { sender_id: string }).sender_id !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  const { data, error } = await supabaseAdmin
    .from("messages")
    .update({ content: parsed.data.content })
    .eq("id", req.params.messageId)
    .select()
    .single();
  if (error) return res.status(400).json({ message: error.message });
  return res.json(data);
});

router.delete("/messages/:messageId", requireAuth, async (req: RequestWithAuth, res: Response) => {
  if (!supabaseAdmin || !req.userId) {
    return res.status(500).json({ message: "Serviço indisponível" });
  }
  const { data: msg } = await supabaseAdmin
    .from("messages")
    .select("sender_id, conversation_id")
    .eq("id", req.params.messageId)
    .single();
  if (!msg || (msg as { sender_id: string }).sender_id !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  const { error } = await supabaseAdmin.from("messages").delete().eq("id", req.params.messageId);
  if (error) return res.status(500).json({ message: error.message });
  return res.status(204).send();
});

export default router;
