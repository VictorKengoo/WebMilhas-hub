import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/db";
import { mapProfileToApi } from "../../infrastructure/mapProfile";
import { optionalAuth, requireAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";

const router = Router();
router.use(optionalAuth);

const idParam = z.string().min(16).max(128);

function mapOrder(o: Awaited<ReturnType<typeof prisma.order.findFirst>> & object) {
  if (!o) return null;
  const row = o as Record<string, unknown>;
  const tripRequest = row.tripRequest as Record<string, unknown> | undefined;
  const buyer = row.buyer as Record<string, unknown> | undefined;
  const seller = row.seller as Record<string, unknown> | undefined;
  return {
    id: row.id,
    bid_id: row.bidId,
    trip_request_id: row.tripRequestId,
    buyer_id: row.buyerId,
    seller_id: row.sellerId,
    total_price: row.totalPrice,
    platform_fee: row.platformFee,
    status: row.status,
    booking_code: row.bookingCode,
    ticket_pdf_url: row.ticketPdfUrl,
    paid_at: row.paidAt,
    issued_at: row.issuedAt,
    completed_at: row.completedAt,
    created_at: row.createdAt,
    updated_at: row.updatedAt,
    trip_request: tripRequest
      ? {
          origin_code: tripRequest.originCode,
          origin_name: tripRequest.originName,
          destination_code: tripRequest.destinationCode,
          destination_name: tripRequest.destinationName,
          departure_date: tripRequest.departureDate,
          passengers: tripRequest.passengers,
          return_date: tripRequest.returnDate,
          cabin_class: tripRequest.cabinClass,
        }
      : null,
    buyer: buyer ? mapProfileToApi(buyer as Parameters<typeof mapProfileToApi>[0]) : null,
    seller: seller ? mapProfileToApi(seller as Parameters<typeof mapProfileToApi>[0]) : null,
  };
}

router.get("/my", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const role = req.query.role === "seller" ? "seller" : "buyer";
  const userId = req.userId!;
  const list = await prisma.order.findMany({
    where: role === "buyer" ? { buyerId: userId } : { sellerId: userId },
    orderBy: { createdAt: "desc" },
    include: {
      tripRequest: true,
      buyer: true,
      seller: true,
    },
  });
  return res.json(list.map((o) => mapOrder(o)));
});

router.get("/:id", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const id = idParam.safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ message: "ID inválido" });
  const o = await prisma.order.findFirst({
    where: {
      id: id.data,
      OR: [{ buyerId: req.userId! }, { sellerId: req.userId! }],
    },
    include: { tripRequest: true, buyer: true, seller: true },
  });
  if (!o) return res.status(404).json({ message: "Pedido não encontrado" });
  return res.json(mapOrder(o));
});

const updateOrderSchema = z.object({
  booking_code: z.string().max(200).optional(),
  ticket_pdf_url: z.string().max(2000).optional(),
  status: z.string().max(64).optional(),
  issued_at: z.string().max(64).optional(),
  completed_at: z.string().max(64).optional(),
});

router.patch("/:id", requireAuth, async (req: RequestWithAuth, res: Response) => {
  const id = idParam.safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ message: "ID inválido" });
  const parsed = updateOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Dados inválidos", errors: parsed.error.errors });
  }
  const order = await prisma.order.findUnique({
    where: { id: id.data },
    select: { buyerId: true, sellerId: true },
  });
  if (!order) return res.status(404).json({ message: "Pedido não encontrado" });
  if (order.buyerId !== req.userId && order.sellerId !== req.userId) {
    return res.status(403).json({ message: "Não autorizado" });
  }
  const data: Record<string, unknown> = {};
  if (parsed.data.booking_code !== undefined) data.bookingCode = parsed.data.booking_code;
  if (parsed.data.ticket_pdf_url !== undefined) data.ticketPdfUrl = parsed.data.ticket_pdf_url || null;
  if (parsed.data.status !== undefined) data.status = parsed.data.status;
  if (parsed.data.issued_at !== undefined) data.issuedAt = parsed.data.issued_at;
  if (parsed.data.completed_at !== undefined) data.completedAt = parsed.data.completed_at;
  const updated = await prisma.order.update({
    where: { id: id.data },
    data: data as Parameters<typeof prisma.order.update>[0]["data"],
    include: { tripRequest: true, buyer: true, seller: true },
  });
  return res.json(mapOrder(updated));
});

export default router;
