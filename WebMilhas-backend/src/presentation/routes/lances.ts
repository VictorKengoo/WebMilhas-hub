import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/db";
import { optionalAuth, requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";

const router = Router();

router.use(optionalAuth);

router.get("/balance", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const profile = await prisma.profile.findUnique({
    where: { userId: req.userId! },
    select: { lancesBalance: true },
  });
  const balance = profile?.lancesBalance ?? 0;
  return res.json(balance);
});

router.get("/history", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const list = await prisma.lanceTransaction.findMany({
    where: { userId: req.userId! },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return res.json(
    list.map((t) => ({
      id: t.id,
      user_id: t.userId,
      type: t.type,
      amount: t.amount,
      balance_after: t.balanceAfter,
      description: t.description,
      reference_id: t.referenceId,
      created_at: t.createdAt,
    }))
  );
});

const consumeSchema = z.object({
  description: z.string().max(500).optional(),
  referenceId: z.string().uuid().optional().nullable(),
});

router.post("/consume", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const parsed = consumeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: req.userId! },
    select: { lancesBalance: true },
  });
  if (!profile || profile.lancesBalance < 1) {
    return res.status(400).json({ message: "Saldo de lances insuficiente" });
  }

  const newBalance = profile.lancesBalance - 1;
  await prisma.$transaction([
    prisma.profile.update({
      where: { userId: req.userId! },
      data: { lancesBalance: newBalance },
    }),
    prisma.lanceTransaction.create({
      data: {
        userId: req.userId!,
        type: "consume",
        amount: -1,
        balanceAfter: newBalance,
        description: (parsed.data.description ?? "").slice(0, 500),
        referenceId: parsed.data.referenceId ?? null,
      },
    }),
  ]);
  return res.json(true);
});

/**
 * CRÍTICO: não expor ao browser. Só webhook interno / jobs com LANCES_ADMIN_SECRET.
 * Crédito de lances para usuários deve ocorrer via POST /payments/create (validado no servidor).
 */
const addSchema = z.object({
  userId: z.string().min(1),
  amount: z.number().int().positive().max(100_000),
  description: z.string().max(500),
});

router.post("/add", async (req, res: Response) => {
  const secret = process.env.LANCES_ADMIN_SECRET;
  if (!secret || req.headers["x-lances-admin-secret"] !== secret) {
    return res.status(403).json({
      message:
        "Proibido: crédito de lances só via pagamento confirmado (API interna / webhook).",
    });
  }
  const parsed = addSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: parsed.data.userId },
    select: { lancesBalance: true },
  });
  if (!profile) {
    return res.status(404).json({ message: "Usuário não encontrado" });
  }
  const newBalance = profile.lancesBalance + parsed.data.amount;

  await prisma.$transaction([
    prisma.profile.update({
      where: { userId: parsed.data.userId },
      data: { lancesBalance: newBalance },
    }),
    prisma.lanceTransaction.create({
      data: {
        userId: parsed.data.userId,
        type: "add",
        amount: parsed.data.amount,
        balanceAfter: newBalance,
        description: parsed.data.description.slice(0, 500),
      },
    }),
  ]);
  return res.json(newBalance);
});

export default router;
