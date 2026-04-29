import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/db";
import { requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";
import { AD_STATUS } from "../../application/escrowService";

const router = Router();

router.get("/trip/:tripRequestId", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const chats = await prisma.negotiationChat.findMany({
    where: {
      tripRequestId: req.params.tripRequestId,
      OR: [{ buyerId: req.userId! }, { sellerId: req.userId! }],
    },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
    },
    orderBy: { createdAt: "asc" },
  });
  return res.json(chats);
});

router.get("/:chatId/messages", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const chat = await prisma.negotiationChat.findUnique({
    where: { id: req.params.chatId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!chat) return res.status(404).json({ message: "Chat não encontrado" });
  if (chat.buyerId !== req.userId && chat.sellerId !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  return res.json(chat.messages);
});

const sendSchema = z.object({
  content: z.string().min(1).max(8000),
});

router.post("/:chatId/messages", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const parsed = sendSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Conteúdo inválido" });
  const chat = await prisma.negotiationChat.findUnique({
    where: { id: req.params.chatId },
    include: { tripRequest: { select: { status: true } } },
  });
  if (!chat) return res.status(404).json({ message: "Chat não encontrado" });
  if (chat.buyerId !== req.userId && chat.sellerId !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  if (chat.status !== "active") {
    return res.status(400).json({ message: "Chat arquivado" });
  }
  if (chat.tripRequest.status === AD_STATUS.EXPIRED) {
    return res.status(400).json({ message: "Pedido expirado" });
  }
  await prisma.tripRequest.update({
    where: { id: chat.tripRequestId },
    data: { lastBuyerInteractionAt: new Date() },
  });
  const msg = await prisma.negotiationMessage.create({
    data: {
      chatId: chat.id,
      senderId: req.userId!,
      content: parsed.data.content,
    },
  });
  return res.status(201).json(msg);
});

export default router;
