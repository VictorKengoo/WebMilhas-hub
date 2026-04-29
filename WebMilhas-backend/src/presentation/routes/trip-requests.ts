import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/db";
import { mapProfileToApi } from "../../infrastructure/mapProfile";
import { optionalAuth, requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";
import { requireBuyerCanCreateAd } from "../middleware/buyerCanCreateAd";
import { AD_STATUS } from "../../application/escrowService";

const router = Router();

const OPEN_STATUSES = [AD_STATUS.OPEN, "open"];

router.use(optionalAuth);

const createSchema = z.object({
  origin_code: z.string(),
  origin_name: z.string(),
  destination_code: z.string(),
  destination_name: z.string(),
  departure_date: z.string(),
  return_date: z.string().optional(),
  is_round_trip: z.boolean(),
  passengers: z.number().int().positive(),
  cabin_class: z.string().optional(),
  trip_type: z.string().optional(),
  notes: z.string().optional(),
});

function mapTripRequest(tr: {
  id: string;
  buyerId: string;
  originCode: string;
  originName: string;
  destinationCode: string;
  destinationName: string;
  departureDate: string;
  returnDate: string | null;
  isRoundTrip: boolean;
  passengers: number;
  cabinClass: string | null;
  tripType: string | null;
  notes: string | null;
  status: string;
  bidsCount: number;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  buyer?: { userId: string; displayName: string | null; fullName: string | null; avatarUrl: string | null; reputationScore: number };
}) {
  const base = {
    id: tr.id,
    buyer_id: tr.buyerId,
    origin_code: tr.originCode,
    origin_name: tr.originName,
    destination_code: tr.destinationCode,
    destination_name: tr.destinationName,
    departure_date: tr.departureDate,
    return_date: tr.returnDate,
    is_round_trip: tr.isRoundTrip,
    passengers: tr.passengers,
    cabin_class: tr.cabinClass,
    trip_type: tr.tripType,
    notes: tr.notes,
    status: tr.status,
    bids_count: tr.bidsCount,
    expires_at: tr.expiresAt?.toISOString() ?? null,
    created_at: tr.createdAt,
    updated_at: tr.updatedAt,
  };
  if (tr.buyer) {
    return { ...base, buyer: { id: tr.buyer.userId, display_name: tr.buyer.displayName, full_name: tr.buyer.fullName, avatar_url: tr.buyer.avatarUrl, reputation_score: tr.buyer.reputationScore } };
  }
  return base;
}

const CABIN_CLASSES = [
  { value: "economy", label: "Econômica" },
  { value: "premium_economy", label: "Premium Economy" },
  { value: "business", label: "Executiva" },
  { value: "first", label: "Primeira Classe" },
];

router.get("/options", (_req, res: Response) => {
  return res.json({
    cabin_classes: CABIN_CLASSES,
    trip_types: [
      { value: "nacional", label: "Nacional" },
      { value: "internacional", label: "Internacional" },
    ],
  });
});

router.get("/my", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const list = await prisma.tripRequest.findMany({
    where: { buyerId: req.userId! },
    orderBy: { createdAt: "desc" },
  });
  return res.json(list.map(mapTripRequest));
});

router.get("/open", async (_req, res: Response) => {
  const list = await prisma.tripRequest.findMany({
    where: { status: { in: OPEN_STATUSES } },
    orderBy: { createdAt: "desc" },
    include: { buyer: true },
  });
  return res.json(list.map(mapTripRequest));
});

router.get("/:id", async (req, res: Response) => {
  const tr = await prisma.tripRequest.findUnique({
    where: { id: req.params.id },
  });
  if (!tr) return res.json(null);
  return res.json(mapTripRequest(tr));
});

router.post("/", requireAuth, requireBuyerCanCreateAd, async (req: RequestWithAuth, res: Response) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const { origin_code, destination_code, departure_date, return_date, passengers } = parsed.data;
  if (origin_code.length < 3 || destination_code.length < 3) {
    return res.status(400).json({ message: "Origem e destino devem ter pelo menos 3 caracteres" });
  }
  if (passengers < 1 || passengers > 9) {
    return res.status(400).json({ message: "Número de passageiros deve ser entre 1 e 9" });
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const depDate = new Date(departure_date);
  if (depDate.getTime() < today.getTime()) {
    return res.status(400).json({ message: "Data de ida deve ser hoje ou no futuro" });
  }
  if (return_date) {
    const retDate = new Date(return_date);
    if (retDate.getTime() < depDate.getTime()) {
      return res.status(400).json({ message: "Data de volta deve ser igual ou posterior à data de ida" });
    }
  }
  const tr = await prisma.tripRequest.create({
    data: {
      buyerId: req.userId!,
      status: AD_STATUS.OPEN,
      lastBuyerInteractionAt: new Date(),
      originCode: parsed.data.origin_code,
      originName: parsed.data.origin_name,
      destinationCode: parsed.data.destination_code,
      destinationName: parsed.data.destination_name,
      departureDate: parsed.data.departure_date,
      returnDate: parsed.data.return_date ?? null,
      isRoundTrip: parsed.data.is_round_trip,
      passengers: parsed.data.passengers,
      cabinClass: parsed.data.cabin_class ?? null,
      tripType: parsed.data.trip_type ?? null,
      notes: parsed.data.notes ?? null,
    },
  });
  return res.status(201).json(mapTripRequest(tr));
});

router.patch("/:id", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const updateSchema = z.object({
    origin_code: z.string().min(3).optional(),
    origin_name: z.string().min(2).optional(),
    destination_code: z.string().min(3).optional(),
    destination_name: z.string().min(2).optional(),
    departure_date: z.string().optional(),
    return_date: z.string().nullable().optional(),
    is_round_trip: z.boolean().optional(),
    passengers: z.number().int().positive().optional(),
    cabin_class: z.string().optional(),
    notes: z.string().optional(),
  });
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const existing = await prisma.tripRequest.findUnique({
    where: { id: req.params.id },
    select: { buyerId: true, departureDate: true, returnDate: true, isRoundTrip: true },
  });
  if (!existing || existing.buyerId !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  const nextDeparture = parsed.data.departure_date ?? existing.departureDate;
  const nextReturn = parsed.data.return_date !== undefined ? parsed.data.return_date : existing.returnDate;
  const nextRoundTrip = parsed.data.is_round_trip ?? existing.isRoundTrip;
  if (nextRoundTrip && !nextReturn) {
    return res.status(400).json({ message: "Data de volta é obrigatória para ida e volta" });
  }
  if (nextReturn) {
    const depDate = new Date(nextDeparture);
    const retDate = new Date(nextReturn);
    if (retDate.getTime() < depDate.getTime()) {
      return res.status(400).json({ message: "Data de volta deve ser igual ou posterior à data de ida" });
    }
  }
  const data: Record<string, unknown> = {};
  if (parsed.data.origin_code !== undefined) data.originCode = parsed.data.origin_code;
  if (parsed.data.origin_name !== undefined) data.originName = parsed.data.origin_name;
  if (parsed.data.destination_code !== undefined) data.destinationCode = parsed.data.destination_code;
  if (parsed.data.destination_name !== undefined) data.destinationName = parsed.data.destination_name;
  if (parsed.data.departure_date !== undefined) data.departureDate = parsed.data.departure_date;
  if (parsed.data.return_date !== undefined) data.returnDate = parsed.data.return_date;
  if (parsed.data.is_round_trip !== undefined) data.isRoundTrip = parsed.data.is_round_trip;
  if (parsed.data.passengers !== undefined) data.passengers = parsed.data.passengers;
  if (parsed.data.cabin_class !== undefined) data.cabinClass = parsed.data.cabin_class;
  if (parsed.data.notes !== undefined) data.notes = parsed.data.notes;
  const tr = await prisma.tripRequest.update({
    where: { id: req.params.id },
    data: {
      ...(data as object),
      lastBuyerInteractionAt: new Date(),
    } as Parameters<typeof prisma.tripRequest.update>[0]["data"],
  });
  return res.json(mapTripRequest(tr));
});

router.delete("/:id", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const existing = await prisma.tripRequest.findUnique({
    where: { id: req.params.id },
    select: { buyerId: true },
  });
  if (!existing || existing.buyerId !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  await prisma.bid.deleteMany({ where: { tripRequestId: req.params.id } });
  await prisma.tripRequest.delete({ where: { id: req.params.id } });
  return res.status(204).send();
});

export default router;
