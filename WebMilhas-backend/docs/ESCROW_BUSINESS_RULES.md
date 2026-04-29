# Escrow & ads — business rules (implementation)

## Status enums

| Entity | Values |
|--------|--------|
| **Ad (`TripRequest.status`)** | `OPEN`, `IN_NEGOTIATION`, `COMPLETED`, `EXPIRED`, `CANCELLED` (legacy `open` still listed in `/open`) |
| **Token (`TokenTransaction.status`)** | `PENDING_ESCROW`, `CONSUMED`, `REFUNDED` |
| **Bid (`Bid.status`)** | `pending`, `negotiation_active`, `negotiation_superseded`, `expired_ad` |
| **Chat (`NegotiationChat.status`)** | `active`, `archived` |

## API

| Action | Method | Route | Body |
|--------|--------|-------|------|
| Place bid (1 token → escrow) | POST | `/api/bids` | `trip_request_id`, `mileage_quantity`, `price_per_thousand`, `ttl_hours` |
| Accept bid | POST | `/api/bids/accept` | `bidId` |
| Switch seller | POST | `/api/bids/switch-seller` | `newBidId` |
| Complete ad (refund pending escrow) | POST | `/api/bids/complete-ad` | `tripRequestId` |
| Rate seller (unlock new ads) | POST | `/api/trip-request-reviews` | `trip_request_id`, `rating`, `comment?` |
| Negotiation messages | POST | `/api/negotiation-chats/:chatId/messages` | `content` |

## Cron

- On server start, an interval runs **every hour**.
- Ads in `OPEN` or `IN_NEGOTIATION` with `lastBuyerInteractionAt` older than **72h** → `EXPIRED`, all `PENDING_ESCROW` tokens for that ad **refunded**; `CONSUMED` never refunded.

## Buyer guard

- `POST /api/trip-requests` uses middleware: if any ad is `COMPLETED` and has **no** `TripRequestReview`, respond **403** `RATING_REQUIRED`.

## Wallet audit

- `LanceTransaction.type`: `escrow_hold` (−1), `escrow_refund` (+1), `escrow_consume` (0, informational).
