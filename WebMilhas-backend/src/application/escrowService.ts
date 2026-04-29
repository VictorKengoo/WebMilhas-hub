import type { Prisma } from "@prisma/client";
import { prisma } from "../infrastructure/db";

export const AD_STATUS = {
  OPEN: "OPEN",
  IN_NEGOTIATION: "IN_NEGOTIATION",
  COMPLETED: "COMPLETED",
  EXPIRED: "EXPIRED",
  CANCELLED: "CANCELLED",
} as const;

export const TOKEN_STATUS = {
  PENDING_ESCROW: "PENDING_ESCROW",
  CONSUMED: "CONSUMED",
  REFUNDED: "REFUNDED",
} as const;

export const BID_STATUS = {
  PENDING: "pending",
  NEGOTIATION_ACTIVE: "negotiation_active",
  NEGOTIATION_SUPERSEDED: "negotiation_superseded",
  EXPIRED_AD: "expired_ad",
} as const;

const OPEN_ALIASES = ["OPEN", "open"];

function isAdOpen(status: string) {
  return OPEN_ALIASES.includes(status);
}

/** First system message: contextual card JSON */
function buildAdBannerPayload(tripRequest: {
  id: string;
  originName: string;
  destinationName: string;
  departureDate: string;
  passengers: number;
  notes: string | null;
}, bid: { totalPrice: number; mileageQuantity: number; pricePerThousand: number }) {
  return {
    type: "ad_bid_banner",
    ad_id: tripRequest.id,
    route: `${tripRequest.originName} → ${tripRequest.destinationName}`,
    departure_date: tripRequest.departureDate,
    passengers: tripRequest.passengers,
    notes: tripRequest.notes,
    agreed_total_price: bid.totalPrice,
    agreed_mileage: bid.mileageQuantity,
    price_per_thousand: bid.pricePerThousand,
  };
}

/**
 * Seller places bid on OPEN ad: deduct 1 token, record PENDING_ESCROW (not consumed).
 */
export async function placeBid(params: {
  sellerId: string;
  tripRequestId: string;
  mileageQuantity: number;
  pricePerThousand: number;
  ttlHours: number;
  platformFeeRate?: number;
}) {
  const platformFeeRate = params.platformFeeRate ?? 0.05;
  const baseCost = (params.mileageQuantity / 1000) * params.pricePerThousand;
  if (!Number.isFinite(baseCost) || baseCost <= 0) {
    throw new Error("INVALID_PRICING");
  }
  const platformFee = baseCost * platformFeeRate;
  const totalPrice = baseCost;
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + params.ttlHours);

  return prisma.$transaction(async (tx) => {
    const ad = await tx.tripRequest.findUnique({
      where: { id: params.tripRequestId },
      select: { buyerId: true, status: true },
    });
    if (!ad || !isAdOpen(ad.status)) {
      throw new Error("AD_NOT_OPEN");
    }
    if (ad.buyerId === params.sellerId) {
      throw new Error("BUYER_CANNOT_BID");
    }
    const existingBid = await tx.bid.findFirst({
      where: { tripRequestId: params.tripRequestId, sellerId: params.sellerId, status: BID_STATUS.PENDING },
    });
    if (existingBid) {
      throw new Error("ALREADY_BIDDING");
    }

    const profile = await tx.profile.findUnique({
      where: { userId: params.sellerId },
      select: { lancesBalance: true },
    });
    if (!profile || profile.lancesBalance < 1) {
      throw new Error("INSUFFICIENT_TOKENS");
    }

    const balanceAfterDebit = profile.lancesBalance - 1;
    await tx.profile.update({
      where: { userId: params.sellerId },
      data: { lancesBalance: balanceAfterDebit },
    });
    const lanceDebit = await tx.lanceTransaction.create({
      data: {
        userId: params.sellerId,
        type: "escrow_hold",
        amount: -1,
        balanceAfter: balanceAfterDebit,
        description: `Lance em escrow — pedido ${params.tripRequestId.slice(0, 8)}…`,
        referenceId: params.tripRequestId,
      },
    });

    const bid = await tx.bid.create({
      data: {
        tripRequestId: params.tripRequestId,
        sellerId: params.sellerId,
        mileageQuantity: params.mileageQuantity,
        pricePerThousand: params.pricePerThousand,
        totalPrice,
        platformFee,
        ttlHours: params.ttlHours,
        expiresAt,
        status: BID_STATUS.PENDING,
      },
    });

    const tokenTx = await tx.tokenTransaction.create({
      data: {
        userId: params.sellerId,
        bidId: bid.id,
        tripRequestId: params.tripRequestId,
        amount: 1,
        status: TOKEN_STATUS.PENDING_ESCROW,
        lanceDebitId: lanceDebit.id,
      },
    });

    await tx.tripRequest.update({
      where: { id: params.tripRequestId },
      data: { bidsCount: { increment: 1 } },
    });

    return { bid, tokenTransaction: tokenTx };
  });
}

/**
 * Buyer accepts bid: token CONSUMED, ad → IN_NEGOTIATION, chat + first message.
 * Other sellers' tokens stay PENDING_ESCROW until complete or expire.
 */
export async function acceptBid(params: { buyerId: string; bidId: string }) {
  return prisma.$transaction(async (tx) => {
    const bid = await tx.bid.findUnique({
      where: { id: params.bidId },
      include: {
        tripRequest: true,
        tokenTransaction: true,
      },
    });
    if (!bid?.tripRequest) throw new Error("BID_NOT_FOUND");
    if (bid.tripRequest.buyerId !== params.buyerId) throw new Error("FORBIDDEN");
    if (!isAdOpen(bid.tripRequest.status)) throw new Error("AD_NOT_OPEN");
    if (!bid.tokenTransaction || bid.tokenTransaction.status !== TOKEN_STATUS.PENDING_ESCROW) {
      throw new Error("TOKEN_NOT_IN_ESCROW");
    }

    await tx.tokenTransaction.update({
      where: { id: bid.tokenTransaction.id },
      data: { status: TOKEN_STATUS.CONSUMED },
    });
    await tx.lanceTransaction.create({
      data: {
        userId: bid.sellerId,
        type: "escrow_consume",
        amount: 0,
        balanceAfter: (await tx.profile.findUnique({ where: { userId: bid.sellerId }, select: { lancesBalance: true } }))!.lancesBalance,
        description: `Lead adquirido — pedido ${bid.tripRequestId.slice(0, 8)}…`,
        referenceId: bid.id,
      },
    });

    await tx.bid.update({ where: { id: bid.id }, data: { status: BID_STATUS.NEGOTIATION_ACTIVE } });
    await tx.tripRequest.update({
      where: { id: bid.tripRequestId },
      data: {
        status: AD_STATUS.IN_NEGOTIATION,
        acceptedBidId: bid.id,
        lastBuyerInteractionAt: new Date(),
      },
    });

    const order = await tx.order.create({
      data: {
        bidId: bid.id,
        tripRequestId: bid.tripRequestId,
        buyerId: params.buyerId,
        sellerId: bid.sellerId,
        totalPrice: bid.totalPrice,
        platformFee: bid.platformFee,
      },
    });

    const chat = await tx.negotiationChat.create({
      data: {
        tripRequestId: bid.tripRequestId,
        bidId: bid.id,
        buyerId: params.buyerId,
        sellerId: bid.sellerId,
        status: "active",
      },
    });

    const banner = buildAdBannerPayload(bid.tripRequest, bid);
    await tx.negotiationMessage.create({
      data: {
        chatId: chat.id,
        senderId: null,
        content: "[Sistema] Negociação iniciada — resumo do pedido e lance aceito.",
        metadata: JSON.stringify(banner),
      },
    });

    return { order, chat, bid };
  });
}

async function refundTokenTx(tx: Prisma.TransactionClient, tokenTxId: string, sellerId: string) {
  const tokenTx = await tx.tokenTransaction.findUnique({ where: { id: tokenTxId } });
  if (!tokenTx || tokenTx.status !== TOKEN_STATUS.PENDING_ESCROW) return;

  const profile = await tx.profile.findUnique({
    where: { userId: sellerId },
    select: { lancesBalance: true },
  });
  if (!profile) return;
  const newBal = profile.lancesBalance + tokenTx.amount;
  await tx.profile.update({ where: { userId: sellerId }, data: { lancesBalance: newBal } });
  const refundLance = await tx.lanceTransaction.create({
    data: {
      userId: sellerId,
      type: "escrow_refund",
      amount: tokenTx.amount,
      balanceAfter: newBal,
      description: `Devolução escrow — pedido ${tokenTx.tripRequestId.slice(0, 8)}…`,
      referenceId: tokenTx.bidId,
    },
  });
  await tx.tokenTransaction.update({
    where: { id: tokenTxId },
    data: { status: TOKEN_STATUS.REFUNDED, lanceRefundId: refundLance.id },
  });
}

/**
 * Buyer switches seller: previous token stays CONSUMED; new bid consumed; old chat archived.
 */
export async function switchSeller(params: { buyerId: string; newBidId: string }) {
  return prisma.$transaction(async (tx) => {
    const newBid = await tx.bid.findUnique({
      where: { id: params.newBidId },
      include: { tripRequest: true, tokenTransaction: true },
    });
    if (!newBid?.tripRequest) throw new Error("BID_NOT_FOUND");
    if (newBid.tripRequest.buyerId !== params.buyerId) throw new Error("FORBIDDEN");
    if (newBid.tripRequest.status !== AD_STATUS.IN_NEGOTIATION) throw new Error("AD_NOT_IN_NEGOTIATION");
    if (!newBid.tokenTransaction || newBid.tokenTransaction.status !== TOKEN_STATUS.PENDING_ESCROW) {
      throw new Error("NEW_BID_NOT_IN_ESCROW");
    }

    const prevBidId = newBid.tripRequest.acceptedBidId;
    if (!prevBidId || prevBidId === newBid.id) throw new Error("INVALID_SWITCH");

    const prevBid = await tx.bid.findUnique({
      where: { id: prevBidId },
      include: { negotiationChat: true, order: true },
    });
    if (prevBid?.negotiationChat) {
      await tx.negotiationChat.update({
        where: { id: prevBid.negotiationChat.id },
        data: { status: "archived" },
      });
    }
    await tx.bid.update({
      where: { id: prevBidId },
      data: { status: BID_STATUS.NEGOTIATION_SUPERSEDED },
    });

    await tx.tokenTransaction.update({
      where: { id: newBid.tokenTransaction.id },
      data: { status: TOKEN_STATUS.CONSUMED },
    });
    const sellerBal = await tx.profile.findUnique({
      where: { userId: newBid.sellerId },
      select: { lancesBalance: true },
    });
    await tx.lanceTransaction.create({
      data: {
        userId: newBid.sellerId,
        type: "escrow_consume",
        amount: 0,
        balanceAfter: sellerBal!.lancesBalance,
        description: `Lead adquirido (troca de vendedor) — ${newBid.tripRequestId.slice(0, 8)}…`,
        referenceId: newBid.id,
      },
    });

    await tx.bid.update({ where: { id: newBid.id }, data: { status: BID_STATUS.NEGOTIATION_ACTIVE } });
    await tx.tripRequest.update({
      where: { id: newBid.tripRequestId },
      data: { acceptedBidId: newBid.id, lastBuyerInteractionAt: new Date() },
    });

    if (prevBid?.order) {
      await tx.order.delete({ where: { id: prevBid.order.id } }).catch(() => {});
    }
    const order = await tx.order.create({
      data: {
        bidId: newBid.id,
        tripRequestId: newBid.tripRequestId,
        buyerId: params.buyerId,
        sellerId: newBid.sellerId,
        totalPrice: newBid.totalPrice,
        platformFee: newBid.platformFee,
      },
    });

    const chat = await tx.negotiationChat.create({
      data: {
        tripRequestId: newBid.tripRequestId,
        bidId: newBid.id,
        buyerId: params.buyerId,
        sellerId: newBid.sellerId,
        status: "active",
      },
    });
    const banner = buildAdBannerPayload(newBid.tripRequest, newBid);
    await tx.negotiationMessage.create({
      data: {
        chatId: chat.id,
        senderId: null,
        content: "[Sistema] Nova negociação — lance aceito após troca de vendedor.",
        metadata: JSON.stringify(banner),
      },
    });

    return { order, chat };
  });
}

/**
 * Buyer marks ad COMPLETED; refund all PENDING_ESCROW for this ad.
 */
export async function completeAd(params: { buyerId: string; tripRequestId: string }) {
  return prisma.$transaction(async (tx) => {
    const ad = await tx.tripRequest.findUnique({
      where: { id: params.tripRequestId },
      include: {
        bids: { include: { tokenTransaction: true } },
      },
    });
    if (!ad) throw new Error("AD_NOT_FOUND");
    if (ad.buyerId !== params.buyerId) throw new Error("FORBIDDEN");
    if (ad.status !== AD_STATUS.IN_NEGOTIATION && ad.status !== AD_STATUS.OPEN) {
      throw new Error("AD_ALREADY_RESOLVED");
    }

    const pending = await tx.tokenTransaction.findMany({
      where: {
        tripRequestId: params.tripRequestId,
        status: TOKEN_STATUS.PENDING_ESCROW,
      },
    });
    for (const t of pending) {
      await refundTokenTx(tx, t.id, t.userId);
    }

    await tx.bid.updateMany({
      where: {
        tripRequestId: params.tripRequestId,
        status: BID_STATUS.PENDING,
      },
      data: { status: BID_STATUS.EXPIRED_AD },
    });

    const activeChat = await tx.negotiationChat.findFirst({
      where: { tripRequestId: params.tripRequestId, status: "active" },
    });
    if (activeChat) {
      await tx.negotiationChat.update({
        where: { id: activeChat.id },
        data: { status: "archived" },
      });
    }

    await tx.tripRequest.update({
      where: { id: params.tripRequestId },
      data: {
        status: AD_STATUS.COMPLETED,
        completedAt: new Date(),
        lastBuyerInteractionAt: new Date(),
      },
    });

    return { tripRequestId: params.tripRequestId };
  });
}

/** Refund pending escrow for one ad; mark EXPIRED */
export async function expireAd(tripRequestId: string) {
  return prisma.$transaction(async (tx) => {
    const ad = await tx.tripRequest.findUnique({ where: { id: tripRequestId } });
    if (!ad) return;
    if (ad.status !== AD_STATUS.OPEN && ad.status !== AD_STATUS.IN_NEGOTIATION) return;

    const pending = await tx.tokenTransaction.findMany({
      where: { tripRequestId, status: TOKEN_STATUS.PENDING_ESCROW },
    });
    for (const t of pending) {
      await refundTokenTx(tx, t.id, t.userId);
    }

    await tx.bid.updateMany({
      where: { tripRequestId, status: { in: [BID_STATUS.PENDING, BID_STATUS.NEGOTIATION_ACTIVE, BID_STATUS.NEGOTIATION_SUPERSEDED] } },
      data: { status: BID_STATUS.EXPIRED_AD },
    });

    await tx.negotiationChat.updateMany({
      where: { tripRequestId, status: "active" },
      data: { status: "archived" },
    });

    await tx.tripRequest.update({
      where: { id: tripRequestId },
      data: { status: AD_STATUS.EXPIRED, acceptedBidId: null },
    });
  });
}

export async function runAdTimeoutJob(olderThanMs: number) {
  const cutoff = new Date(Date.now() - olderThanMs);
  const ads = await prisma.tripRequest.findMany({
    where: {
      status: { in: [AD_STATUS.OPEN, AD_STATUS.IN_NEGOTIATION, "open"] },
      lastBuyerInteractionAt: { lt: cutoff },
    },
    select: { id: true },
  });
  for (const ad of ads) {
    await expireAd(ad.id);
  }
  return { expiredCount: ads.length };
}
