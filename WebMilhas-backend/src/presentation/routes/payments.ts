import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/db";
import { optionalAuth, requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";
import { LANCE_PACKAGES, SUBSCRIPTION_PLANS } from "../../application/lancesCatalog";

const router = Router();

router.use(optionalAuth);

const paymentCreateSchema = z.object({
  payment_method: z.enum(["pix", "credit_card", "boleto"]),
  amount: z.number().positive(),
  description: z.string().optional(),
  listing_id: z.string().optional(),
  /** Pacote avulso: pkg_5 | pkg_10 | pkg_25 — valor deve bater com o catálogo */
  package_id: z.enum(["pkg_5", "pkg_10", "pkg_25"]).optional(),
  /** Plano: economica | executiva | primeira_classe */
  plan_id: z.enum(["economica", "executiva", "primeira_classe"]).optional(),
  card: z
    .object({
      number: z.string().max(24),
      holder_name: z.string().max(120),
      exp_month: z.string().max(2),
      exp_year: z.string().max(4),
      cvv: z.string().max(4),
    })
    .optional(),
  installments: z.number().int().positive().max(24).optional(),
});

/** Credita lances só no servidor após validação de preço (fluxo mock). */
async function creditLancesAfterPayment(
  userId: string,
  lances: number,
  description: string
): Promise<void> {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: { lancesBalance: true },
  });
  const current = profile?.lancesBalance ?? 0;
  const newBalance = current + lances;
  await prisma.$transaction([
    prisma.profile.update({
      where: { userId },
      data: { lancesBalance: newBalance },
    }),
    prisma.lanceTransaction.create({
      data: {
        userId,
        type: "add",
        amount: lances,
        balanceAfter: newBalance,
        description,
      },
    }),
  ]);
}

router.post("/create", requireAuth, async (req: RequestWithAuth, res) => {
  const parsed = paymentCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      error: "Dados de pagamento inválidos",
      details: parsed.error.errors,
    });
  }

  const userId = req.userId!;
  let lancesToCredit = 0;
  let creditDescription = parsed.data.description ?? "Pagamento";

  if (parsed.data.package_id) {
    const pkg = LANCE_PACKAGES[parsed.data.package_id];
    if (Math.abs(parsed.data.amount - pkg.price) > 0.01) {
      return res.status(400).json({
        success: false,
        error: "Valor não confere com o pacote selecionado",
      });
    }
    lancesToCredit = pkg.lances;
    creditDescription = pkg.description;
  } else if (parsed.data.plan_id) {
    const plan = SUBSCRIPTION_PLANS[parsed.data.plan_id];
    if (Math.abs(parsed.data.amount - plan.price) > 0.01) {
      return res.status(400).json({
        success: false,
        error: "Valor não confere com o plano selecionado",
      });
    }
    lancesToCredit = plan.lances;
    creditDescription = plan.description;
  }

  // TODO: integrar gateway real; só creditar após confirmação do webhook
  const transactionId = `mock-tx-${userId.slice(0, 8)}-${Date.now()}`;

  if (lancesToCredit > 0) {
    try {
      await creditLancesAfterPayment(userId, lancesToCredit, creditDescription);
    } catch (e) {
      console.error("creditLancesAfterPayment", e);
      return res.status(500).json({ success: false, error: "Falha ao creditar lances" });
    }
  }

  const transaction = {
    id: transactionId,
    status: "completed" as const,
    amount: parsed.data.amount,
    payment_method: parsed.data.payment_method,
    payment_gateway: "mock-gateway",
    external_id: null,
    pix_qr_code_base64:
      parsed.data.payment_method === "pix" ? "mock-qr-code-base64" : null,
    pix_copy_paste:
      parsed.data.payment_method === "pix" ? "mock-pix-copy-paste" : null,
    boleto_url:
      parsed.data.payment_method === "boleto"
        ? "https://example.com/mock-boleto"
        : null,
    card_last_digits:
      parsed.data.payment_method === "credit_card" && parsed.data.card
        ? parsed.data.card.number.replace(/\D/g, "").slice(-4)
        : null,
    card_brand:
      parsed.data.payment_method === "credit_card" ? "VISA" : null,
    installments: parsed.data.installments ?? 1,
    expires_at: null,
    paid_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    lances_credited: lancesToCredit,
  };

  return res.status(201).json({
    success: true,
    transaction,
    payment: {
      status: "completed",
      pix_copy_paste: transaction.pix_copy_paste ?? undefined,
      pix_qr_code_base64: transaction.pix_qr_code_base64 ?? undefined,
      boleto_url: transaction.boleto_url ?? undefined,
    },
  });
});

router.get("/status/:transactionId", requireAuth, (req: RequestWithAuth, res) => {
  const { transactionId } = req.params;
  if (!transactionId || transactionId.length > 200 || !/^mock-tx-[\w-]+$/.test(transactionId)) {
    return res.status(400).json({ success: false, error: "ID inválido" });
  }
  const prefix = `mock-tx-${req.userId!.slice(0, 8)}-`;
  if (!transactionId.startsWith(prefix)) {
    return res.status(404).json({ success: false, error: "Transação não encontrada" });
  }

  return res.json({
    success: true,
    transaction: {
      id: transactionId,
      status: "completed",
      amount: 0,
      payment_method: "pix",
      payment_gateway: "mock-gateway",
      external_id: null,
      pix_qr_code_base64: null,
      pix_copy_paste: null,
      boleto_url: null,
      card_last_digits: null,
      card_brand: null,
      installments: 1,
      expires_at: null,
      paid_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    },
  });
});

export default router;
