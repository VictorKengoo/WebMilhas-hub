import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/db";
import { requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";

const router = Router();
const idParam = z.string().min(16).max(128);

function mapNotif(n: { id: string; userId: string; type: string; title: string; message: string; isRead: boolean; readAt: Date | null; data: string | null; createdAt: Date }) {
  return {
    id: n.id,
    user_id: n.userId,
    type: n.type,
    title: n.title,
    message: n.message,
    is_read: n.isRead,
    read_at: n.readAt?.toISOString() ?? null,
    data: n.data,
    created_at: n.createdAt.toISOString(),
  };
}

router.get("/", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const list = await prisma.notification.findMany({
    where: { userId: req.userId! },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return res.json(list.map(mapNotif));
});

router.get("/unread-count", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const count = await prisma.notification.count({
    where: { userId: req.userId!, isRead: false },
  });
  return res.json({ count });
});

router.post("/:id/read", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const id = idParam.safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ message: "ID inválido" });
  const notif = await prisma.notification.findFirst({
    where: { id: id.data, userId: req.userId! },
    select: { id: true },
  });
  if (!notif) return res.status(404).json({ message: "Não encontrado" });
  await prisma.notification.update({
    where: { id: id.data },
    data: { isRead: true, readAt: new Date() },
  });
  return res.status(204).send();
});

router.post("/read-all", requireAuth, async (req: RequestWithAuth, res: Response) => {
  await prisma.notification.updateMany({
    where: { userId: req.userId!, isRead: false },
    data: { isRead: true, readAt: new Date() },
  });
  return res.status(204).send();
});

export default router;
