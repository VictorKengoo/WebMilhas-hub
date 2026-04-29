import { prisma } from "../infrastructure/db";
import { LANCE_PACKAGES, SUBSCRIPTION_PLANS } from "./lancesCatalog";

export function mapPagSeguroStatus(pgStatus: string | undefined): string | null {
  if (!pgStatus || typeof pgStatus !== "string") return null;
  const statusMap: Record<string, string> = {
    AUTHORIZED: "completed",
    PAID: "completed",
    AVAILABLE: "completed",
    IN_ANALYSIS: "pending",
    DECLINED: "failed",
    CANCELED: "cancelled",
    CANCELLED: "cancelled",
    WAITING: "pending",
  };
  return statusMap[pgStatus] || "pending";
}

/** Extrai ID externo PagSeguro (vários formatos de notificação). */
export function extractPagSeguroExternalId(payload: Record<string, unknown>): string | null {
  if (typeof payload.id === "string" && payload.id) return payload.id;
  const charges = payload.charges as unknown[] | undefined;
  const first = charges?.[0] as Record<string, unknown> | undefined;
  if (first && typeof first.id === "string") return first.id;
  if (typeof payload.notificationCode === "string") return payload.notificationCode;
  return null;
}

export function extractPagSeguroChargeStatus(payload: Record<string, unknown>): string | undefined {
  const charges = payload.charges as unknown[] | undefined;
  const first = charges?.[0] as Record<string, unknown> | undefined;
  if (first && typeof first.status === "string") return first.status;
  if (typeof payload.status === "string") return payload.status;
  return undefined;
}

async function creditLances(userId: string, lances: number, description: string) {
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

/**
 * Idempotente: só credita se status vira completed e lancesCredited === 0.
 */
export async function applyPaymentCompletion(paymentTxId: string): Promise<{ credited: boolean }> {
  return prisma.$transaction(async (tx) => {
    const row = await tx.paymentTransaction.findUnique({ where: { id: paymentTxId } });
    if (!row || row.status !== "completed" || row.lancesCredited > 0) {
      return { credited: false };
    }
    let meta: { package_id?: string; plan_id?: string } = {};
    try {
      if (row.metadata) meta = JSON.parse(row.metadata) as typeof meta;
    } catch {
      meta = {};
    }
    let lances = 0;
    let desc = row.description ?? "Pagamento confirmado";
    if (meta.package_id && LANCE_PACKAGES[meta.package_id]) {
      const pkg = LANCE_PACKAGES[meta.package_id];
      if (Math.abs(row.amount - pkg.price) <= 0.02) {
        lances = pkg.lances;
        desc = pkg.description;
      }
    } else if (meta.plan_id && SUBSCRIPTION_PLANS[meta.plan_id]) {
      const plan = SUBSCRIPTION_PLANS[meta.plan_id];
      if (Math.abs(row.amount - plan.price) <= 0.02) {
        lances = plan.lances;
        desc = plan.description;
        await tx.profile.update({
          where: { userId: row.userId },
          data: { subscriptionPlan: meta.plan_id },
        });
      }
    }
    if (lances <= 0) {
      return { credited: false };
    }
    const profile = await tx.profile.findUnique({
      where: { userId: row.userId },
      select: { lancesBalance: true },
    });
    const newBal = (profile?.lancesBalance ?? 0) + lances;
    await tx.profile.update({
      where: { userId: row.userId },
      data: { lancesBalance: newBal },
    });
    await tx.lanceTransaction.create({
      data: {
        userId: row.userId,
        type: "add",
        amount: lances,
        balanceAfter: newBal,
        description: desc,
        referenceId: paymentTxId,
      },
    });
    await tx.paymentTransaction.update({
      where: { id: paymentTxId },
      data: { lancesCredited: lances, paidAt: new Date() },
    });
    return { credited: true };
  });
}

export async function processPagSeguroWebhookPayload(payload: Record<string, unknown>): Promise<void> {
  const externalId = extractPagSeguroExternalId(payload);
  const pgStatus = extractPagSeguroChargeStatus(payload);
  const status = mapPagSeguroStatus(pgStatus) ?? "pending";
  if (!externalId) return;

  const txRow = await prisma.paymentTransaction.findUnique({
    where: { externalId },
  });
  if (!txRow) {
    console.warn("[webhook] payment_transactions sem external_id:", externalId);
    return;
  }
  const updates: { status: string; paidAt?: Date } = { status };
  if (status === "completed") updates.paidAt = new Date();
  await prisma.paymentTransaction.update({
    where: { id: txRow.id },
    data: updates,
  });
  if (status === "completed") {
    await applyPaymentCompletion(txRow.id);
  }
}
