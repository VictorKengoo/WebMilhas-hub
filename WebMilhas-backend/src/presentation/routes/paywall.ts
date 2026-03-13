import { Router } from "express";
import { z } from "zod";

const router = Router();

const PLANS = [
  {
    id: "pro",
    name: "Pro",
    price: 29.9,
    popular: true,
    features: [
      "Até 5 anúncios/mês inclusos",
      "Destaque nos resultados",
      "Selo de vendedor verificado",
      "Suporte prioritário",
    ],
  },
  {
    id: "business",
    name: "Business",
    price: 89.9,
    popular: false,
    features: [
      "Anúncios ilimitados",
      "Destaque premium nos resultados",
      "Selo de vendedor verificado",
      "Suporte VIP 24/7",
      "Relatórios de performance",
      "API de integração",
    ],
  },
];

router.get("/plans", (_req, res) => {
  return res.json({ plans: PLANS });
});

const paywallCheckSchema = z.object({
  userId: z.string(),
  mileageQuantity: z.number().int().positive(),
});

const calculateFee = (mileageQuantity: number): { amount: number; label: string } => {
  if (mileageQuantity <= 20000) {
    return { amount: 5.9, label: "Até 20k milhas" };
  } else if (mileageQuantity <= 100000) {
    return { amount: 14.9, label: "20k a 100k milhas" };
  } else {
    return { amount: 29.9, label: "Acima de 100k milhas" };
  }
};

router.post("/check", (req, res) => {
  const parsed = paywallCheckSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      allowed: false,
      reason: "payment_required",
    });
  }

  const { mileageQuantity } = parsed.data;

  // TODO: replace all logic below with real profile + subscription + listing count checks in DB

  const fee = calculateFee(mileageQuantity);
  return res.json({
    allowed: false,
    reason: "payment_required",
    fee: fee.amount,
    feeLabel: fee.label,
  });
});

router.post("/mark-free-ad-used", (req, res) => {
  const bodySchema = z.object({
    userId: z.string(),
  });

  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos" });
  }

  // TODO: persist flag has_used_free_ad in profiles table
  return res.status(204).send();
});

router.post("/record-payment", (req, res) => {
  const bodySchema = z.object({
    userId: z.string(),
    listingId: z.string(),
    amount: z.number().positive(),
    description: z.string(),
  });

  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos" });
  }

  // TODO: insert real payment transaction row in database
  return res.status(201).json({
    id: `mock-payment-${Date.now()}`,
  });
});

export default router;

