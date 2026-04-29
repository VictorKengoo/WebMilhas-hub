# PagSeguro → Express + SQLite

## Variáveis

| Variável | Uso |
|----------|-----|
| `PAGSEGURO_WEBHOOK_SECRET` | Mín. 16 caracteres. Todo POST em `/api/payments/webhook` deve enviar `X-Webhook-Secret: <valor>`. |
| `PAGSEGURO_TOKEN` | (Opcional) Se definido, novos registros usam `payment_gateway: pagseguro`. |

## URL no PagSeguro

`POST https://<API_PUBLICA>/api/payments/webhook`

Headers sugeridos (se o painel permitir):

- `X-Webhook-Secret: <PAGSEGURO_WEBHOOK_SECRET>`
- `X-Gateway: pagseguro`
- `Content-Type: application/json`

O corpo deve conter o JSON da notificação. O serviço localiza a transação por `id`, `charges[0].id` ou `notificationCode` (campo `externalId` gravado no create).

## Fluxo

1. Cliente chama `POST /api/payments/create` → grava `PaymentTransaction` com `external_id` (mock: `sim_...`; produção: id devolvido pelo PagSeguro quando integrar API real).
2. PagSeguro notifica → webhook atualiza `status` e, se `completed`, credita lances **uma vez** (idempotente via `lancesCredited`).
3. Metadados `package_id` / `plan_id` + valor conferido com `LANCE_PACKAGES` / `SUBSCRIPTION_PLANS`.

## Mock local (PIX pendente)

Após create PIX, chamar:

```http
POST /api/payments/webhook/complete-mock
X-Webhook-Secret: <mesmo segredo>
Content-Type: application/json

{ "external_id": "<valor retornado no create>" }
```
