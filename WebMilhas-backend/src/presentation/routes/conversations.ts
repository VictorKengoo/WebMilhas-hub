import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/db";
import { mapProfileToApi } from "../../infrastructure/mapProfile";
import { optionalAuth, requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";

const router = Router();
router.use(optionalAuth);

const cuid = z.string().min(16).max(128);

router.get("/", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const uid = req.userId!;
  const conversations = await prisma.conversation.findMany({
    where: { OR: [{ buyerId: uid }, { sellerId: uid }] },
    orderBy: { lastMessageAt: "desc" },
    include: {
      listing: {
        select: {
          id: true,
          title: true,
          priceTotal: true,
          listingType: true,
          originCode: true,
          destinationCode: true,
          airline: true,
        },
      },
    },
  });
  const convIds = conversations.map((c) => c.id);
  const otherIds = [...new Set(conversations.map((c) => (c.buyerId === uid ? c.sellerId : c.buyerId)))];
  const [profiles, allMessages, unreadGroups] = await Promise.all([
    prisma.profile.findMany({ where: { userId: { in: otherIds } } }),
    convIds.length
      ? prisma.message.findMany({
          where: { conversationId: { in: convIds } },
          orderBy: { createdAt: "desc" },
        })
      : Promise.resolve([]),
    prisma.message.groupBy({
      by: ["conversationId"],
      where: {
        conversationId: { in: convIds },
        isRead: false,
        senderId: { not: uid },
      },
      _count: true,
    }),
  ]);
  const profileMap = new Map(profiles.map((p) => [p.userId, p]));
  const lastMap = new Map<string, (typeof allMessages)[0]>();
  for (const m of allMessages) {
    if (!lastMap.has(m.conversationId)) lastMap.set(m.conversationId, m);
  }
  const unreadMap = new Map(unreadGroups.map((g) => [g.conversationId, g._count]));

  const result = conversations.map((conv) => {
    const otherUserId = conv.buyerId === uid ? conv.sellerId : conv.buyerId;
    const last = lastMap.get(conv.id);
    return {
      id: conv.id,
      listing_id: conv.listingId,
      buyer_id: conv.buyerId,
      seller_id: conv.sellerId,
      created_at: conv.createdAt,
      last_message_at: conv.lastMessageAt,
      listing: conv.listing,
      other_user: profileMap.get(otherUserId)
        ? mapProfileToApi(profileMap.get(otherUserId)!)
        : { id: otherUserId, display_name: null, full_name: null, avatar_url: null },
      last_message: last
        ? { content: last.content, created_at: last.createdAt, sender_id: last.senderId }
        : null,
      unread_count: unreadMap.get(conv.id) ?? 0,
    };
  });
  return res.json(result);
});

router.get("/:id", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const id = cuid.safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ message: "ID inválido" });
  const conv = await prisma.conversation.findUnique({
    where: { id: id.data },
    include: {
      listing: {
        select: {
          id: true,
          title: true,
          priceTotal: true,
          listingType: true,
          originCode: true,
          destinationCode: true,
          airline: true,
          sellerId: true,
        },
      },
    },
  });
  if (!conv) return res.status(404).json({ message: "Conversa não encontrada" });
  if (conv.buyerId !== req.userId && conv.sellerId !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  const otherUserId = conv.buyerId === req.userId! ? conv.sellerId : conv.buyerId;
  const otherUser = await prisma.profile.findUnique({ where: { userId: otherUserId } });
  return res.json({
    ...conv,
    other_user: otherUser ? mapProfileToApi(otherUser) : null,
  });
});

router.get("/:id/messages", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const id = cuid.safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ message: "ID inválido" });
  const conv = await prisma.conversation.findUnique({
    where: { id: id.data },
    select: { buyerId: true, sellerId: true },
  });
  if (!conv) return res.status(404).json({ message: "Conversa não encontrada" });
  if (conv.buyerId !== req.userId && conv.sellerId !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  const messages = await prisma.message.findMany({
    where: { conversationId: id.data },
    orderBy: { createdAt: "asc" },
  });
  return res.json(
    messages.map((m) => ({
      id: m.id,
      conversation_id: m.conversationId,
      sender_id: m.senderId,
      content: m.content,
      is_read: m.isRead,
      read_at: m.readAt,
      created_at: m.createdAt,
    }))
  );
});

const sendMessageSchema = z.object({
  conversationId: cuid,
  content: z.string().min(1).max(8000),
});

router.post("/messages", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const parsed = sendMessageSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const conv = await prisma.conversation.findUnique({
    where: { id: parsed.data.conversationId },
    select: { buyerId: true, sellerId: true },
  });
  if (!conv) return res.status(404).json({ message: "Conversa não encontrada" });
  if (conv.buyerId !== req.userId && conv.sellerId !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  const content = parsed.data.content.replace(/<[^>]*>/g, "").slice(0, 8000);
  const msg = await prisma.$transaction(async (tx) => {
    const m = await tx.message.create({
      data: {
        conversationId: parsed.data.conversationId,
        senderId: req.userId!,
        content,
      },
    });
    await tx.conversation.update({
      where: { id: parsed.data.conversationId },
      data: { lastMessageAt: new Date() },
    });
    return m;
  });
  return res.status(201).json({
    id: msg.id,
    conversation_id: msg.conversationId,
    sender_id: msg.senderId,
    content: msg.content,
    created_at: msg.createdAt,
  });
});

const startSchema = z.object({
  listingId: cuid,
  sellerId: cuid,
});

router.post("/start", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const parsed = startSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const listing = await prisma.listing.findUnique({
    where: { id: parsed.data.listingId },
    select: { sellerId: true },
  });
  if (!listing) return res.status(404).json({ message: "Anúncio não encontrado" });
  if (listing.sellerId === req.userId) {
    return res.status(400).json({ message: "Não é possível conversar consigo mesmo" });
  }
  if (listing.sellerId !== parsed.data.sellerId) {
    return res.status(400).json({ message: "Vendedor não confere com o anúncio" });
  }
  const existing = await prisma.conversation.findUnique({
    where: {
      listingId_buyerId_sellerId: {
        listingId: parsed.data.listingId,
        buyerId: req.userId!,
        sellerId: parsed.data.sellerId,
      },
    },
  });
  if (existing) return res.json({ id: existing.id, isNew: false });
  const created = await prisma.conversation.create({
    data: {
      listingId: parsed.data.listingId,
      buyerId: req.userId!,
      sellerId: parsed.data.sellerId,
    },
  });
  return res.status(201).json({ id: created.id, isNew: true });
});

router.post("/:id/read", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const id = cuid.safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ message: "ID inválido" });
  const conv = await prisma.conversation.findUnique({
    where: { id: id.data },
    select: { buyerId: true, sellerId: true },
  });
  if (!conv || (conv.buyerId !== req.userId && conv.sellerId !== req.userId)) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  await prisma.message.updateMany({
    where: {
      conversationId: id.data,
      senderId: { not: req.userId! },
      isRead: false,
    },
    data: { isRead: true, readAt: new Date() },
  });
  return res.status(204).send();
});

const editMessageSchema = z.object({ content: z.string().min(1).max(8000) });

router.patch("/messages/:messageId", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const messageId = cuid.safeParse(req.params.messageId);
  if (!messageId.success) return res.status(400).json({ message: "ID inválido" });
  const parsed = editMessageSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Dados inválidos" });
  const msg = await prisma.message.findUnique({
    where: { id: messageId.data },
    include: { conversation: true },
  });
  if (!msg || msg.senderId !== req.userId) return res.status(403).json({ message: "Não autorizado" });
  const content = parsed.data.content.replace(/<[^>]*>/g, "").slice(0, 8000);
  const updated = await prisma.message.update({
    where: { id: messageId.data },
    data: { content },
  });
  return res.json(updated);
});

router.delete("/messages/:messageId", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const messageId = cuid.safeParse(req.params.messageId);
  if (!messageId.success) return res.status(400).json({ message: "ID inválido" });
  const msg = await prisma.message.findUnique({ where: { id: messageId.data } });
  if (!msg || msg.senderId !== req.userId) return res.status(403).json({ message: "Não autorizado" });
  await prisma.message.delete({ where: { id: messageId.data } });
  return res.status(204).send();
});

export default router;
