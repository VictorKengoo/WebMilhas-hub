import { Router, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/db";
import { optionalAuth, requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";
import { LANCE_PACKAGES, SUBSCRIPTION_PLANS } from "../../application/lancesCatalog";
import {
  applyPaymentCompletion,
  processPagSeguroWebhookPayload,
} from "../../application/paymentWebhookService";
import { paymentRateLimiter } from "../middleware/security";

const router = Router();
router.use(optionalAuth);

const paymentCreateSchema = z.object({
  payment_method: z.enum(["pix", "credit_card", "boleto"]),
  amount: z.number().positive(),
  description: z.string().max(500).optional(),
  listing_id: z.string().min(16).max(128).optional(),
  package_id: z.enum(["pkg_5", "pkg_10", "pkg_25"]).optional(),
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

function simulatePayment(method: string, amount: number) {
  const externalId = `sim_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  if (method === "pix") {
    const pixCode = `00020126580014br.gov.bcb.pix0136${externalId}5204000053039865802BR5913WebMilhas6008SAOPAULO62070503***6304`;
    return {
      status: "pending" as const,
      external_id: externalId,
      pix_qr_code_base64: null as string | null,
      pix_copy_paste: pixCode,
      boleto_url: null as string | null,
      expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      card_brand: null as string | null,
    };
  }
  if (method === "credit_card") {
    return {
      status: "completed" as const,
      external_id: externalId,
      pix_qr_code_base64: null,
      pix_copy_paste: null,
      boleto_url: null,
      expires_at: null as string | null,
      card_brand: "visa",
    };
  }
  if (method === "boleto") {
    return {
      status: "pending" as const,
      external_id: externalId,
      pix_qr_code_base64: null,
      pix_copy_paste: null,
      boleto_url: `https://boleto.simulated.example/${externalId}`,
      expires_at: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      card_brand: null,
    };
  }
  return {
    status: "completed" as const,
    external_id: externalId,
    pix_qr_code_base64: null,
    pix_copy_paste: null,
    boleto_url: null,
    expires_at: null,
    card_brand: null,
  };
}

function mapTxToApi(row: Awaited<ReturnType<typeof prisma.paymentTransaction.findUnique>> & object) {
  const r = row as Record<string, unknown>;
  return {
    id: r.id,
    user_id: r.userId,
    listing_id: r.listingId,
    amount: r.amount,
    payment_method: r.paymentMethod,
    payment_gateway: r.paymentGateway,
    status: r.status,
    description: r.description,
    external_id: r.externalId,
    pix_qr_code_base64: r.pixQrCodeBase64,
    pix_copy_paste: r.pixCopyPaste,
    boleto_url: r.boletoUrl,
    card_last_digits: r.cardLastDigits,
    card_brand: r.cardBrand,
    installments: r.installments,
    expires_at: r.expiresAt,
    paid_at: r.paidAt,
    lances_credited: r.lancesCredited,
    created_at: r.createdAt,
    updated_at: r.updatedAt,
  };
}

router.post("/create", paymentRateLimiter, requireAuth, async (req: RequestWithAuth, res: Response) => {
  const parsed = paymentCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      error: "Dados de pagamento inválidos",
      details: parsed.error.errors,
    });
  }

  const userId = req.userId!;
  let packageId: string | undefined;
  let planId: string | undefined;
  if (parsed.data.package_id) {
    const pkg = LANCE_PACKAGES[parsed.data.package_id];
    if (Math.abs(parsed.data.amount - pkg.price) > 0.02) {
      return res.status(400).json({ success: false, error: "Valor não confere com o pacote" });
    }
    packageId = parsed.data.package_id;
  } else if (parsed.data.plan_id) {
    const plan = SUBSCRIPTION_PLANS[parsed.data.plan_id];
    if (Math.abs(parsed.data.amount - plan.price) > 0.02) {
      return res.status(400).json({ success: false, error: "Valor não confere com o plano" });
    }
    planId = parsed.data.plan_id;
  }

  const sim = simulatePayment(parsed.data.payment_method, parsed.data.amount);
  const metadata = JSON.stringify({ package_id: packageId ?? null, plan_id: planId ?? null });
  const description =
    parsed.data.description ??
    (packageId
      ? LANCE_PACKAGES[packageId].description
      : planId
        ? SUBSCRIPTION_PLANS[planId].description
        : `Pagamento ${parsed.data.payment_method}`);

  const row = await prisma.paymentTransaction.create({
    data: {
      userId,
      listingId: parsed.data.listing_id ?? null,
      amount: parsed.data.amount,
      paymentMethod: parsed.data.payment_method,
      paymentGateway: process.env.PAGSEGURO_TOKEN ? "pagseguro" : "mock",
      status: sim.status,
      description,
      externalId: sim.external_id,
      pixQrCodeBase64: sim.pix_qr_code_base64,
      pixCopyPaste: sim.pix_copy_paste,
      boletoUrl: sim.boleto_url,
      cardLastDigits:
        parsed.data.payment_method === "credit_card" && parsed.data.card
          ? parsed.data.card.number.replace(/\D/g, "").slice(-4)
          : null,
      cardBrand: sim.card_brand,
      installments: parsed.data.installments ?? 1,
      expiresAt: sim.expires_at ? new Date(sim.expires_at) : null,
      paidAt: sim.status === "completed" ? new Date() : null,
      metadata,
    },
  });

  if (sim.status === "completed") {
    await prisma.paymentTransaction.update({
      where: { id: row.id },
      data: { status: "completed", paidAt: new Date() },
    });
    await applyPaymentCompletion(row.id);
  }

  const fresh = await prisma.paymentTransaction.findUnique({ where: { id: row.id } });
  return res.status(201).json({
    success: true,
    transaction: mapTxToApi(fresh!),
    payment: {
      status: sim.status,
      pix_copy_paste: sim.pix_copy_paste ?? undefined,
      pix_qr_code_base64: sim.pix_qr_code_base64 ?? undefined,
      boleto_url: sim.boleto_url ?? undefined,
    },
  });
});

router.get("/status/:transactionId", paymentRateLimiter, requireAuth, async (req: RequestWithAuth, res: Response) => {
  const id = z.string().min(16).max(128).safeParse(req.params.transactionId);
  if (!id.success) return res.status(400).json({ success: false, error: "ID inválido" });
  const row = await prisma.paymentTransaction.findFirst({
    where: { id: id.data, userId: req.userId! },
  });
  if (!row) return res.status(404).json({ success: false, error: "Transação não encontrada" });
  return res.json({ success: true, transaction: mapTxToApi(row) });
});

/**
 * PagSeguro (e similares): configure URL no painel → POST com segredo no header.
 * Header: X-Webhook-Secret: <PAGSEGURO_WEBHOOK_SECRET>
 */
function webhookAuth(req: Request): boolean {
  const secret = process.env.PAGSEGURO_WEBHOOK_SECRET;
  if (!secret || secret.length < 16) return false;
  const sent =
    (req.headers["x-webhook-secret"] as string) ||
    (req.headers.authorization?.replace(/^Bearer\s+/i, "") ?? "");
  return sent === secret;
}

router.post("/webhook", async (req: Request, res: Response) => {
  if (!webhookAuth(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  let payload: Record<string, unknown>;
  try {
    payload =
      typeof req.body === "object" && req.body !== null && !Array.isArray(req.body)
        ? (req.body as Record<string, unknown>)
        : {};
  } catch {
    return res.status(400).json({ error: "Invalid body" });
  }
  const gateway = (req.headers["x-gateway"] as string) || "pagseguro";
  const ext = payload.id || payload.notificationCode || (payload.charges as unknown[])?.[0];
  const externalId = typeof ext === "string" ? ext : (ext as { id?: string })?.id ?? null;
  const payloadStr = JSON.stringify(payload).slice(0, 120_000);
  await prisma.paymentWebhookLog.create({
    data: {
      gateway,
      eventType: String(payload.event || payload.notificationType || "unknown").slice(0, 128),
      externalId: externalId ? String(externalId).slice(0, 256) : null,
      payload: payloadStr,
    },
  });
  try {
    if (gateway === "pagseguro") {
      await processPagSeguroWebhookPayload(payload);
    }
  } catch (e) {
    console.error("[webhook]", e);
    return res.status(500).json({ error: "Processing failed" });
  }
  return res.status(200).json({ received: true });
});

/** Dev: confirma PIX/boleto mock (mesmo segredo do webhook). Body: { "external_id": "sim_..." } */
router.post("/webhook/complete-mock", async (req: Request, res: Response) => {
  if (!webhookAuth(req)) return res.status(401).json({ error: "Unauthorized" });
  const ext = z.object({ external_id: z.string().min(8).max(256) }).safeParse(req.body);
  if (!ext.success) return res.status(400).json({ error: "external_id obrigatório" });
  const row = await prisma.paymentTransaction.findUnique({
    where: { externalId: ext.data.external_id },
  });
  if (!row) return res.status(404).json({ error: "Transação não encontrada" });
  await prisma.paymentTransaction.update({
    where: { id: row.id },
    data: { status: "completed", paidAt: new Date() },
  });
  await applyPaymentCompletion(row.id);
  return res.json({ ok: true });
});

export default router;
