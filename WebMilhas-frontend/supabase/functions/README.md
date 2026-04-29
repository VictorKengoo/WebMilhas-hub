# Supabase Functions (legado)

Os fluxos **PagSeguro / pagamentos** foram migrados para o backend Node:

- **Criar pagamento:** `POST /api/payments/create` (JWT + cookie)
- **Webhook:** `POST https://<seu-dominio>/api/payments/webhook`  
  - Header obrigatório: `X-Webhook-Secret: <PAGSEGURO_WEBHOOK_SECRET>`
  - Header opcional: `X-Gateway: pagseguro`
- **Concluir mock (PIX/boleto pendente):** `POST /api/payments/webhook/complete-mock` com o mesmo segredo e body `{ "external_id": "sim_..." }`

Configure no PagSeguro a URL do webhook apontando para o servidor Express (não mais `.supabase.co/functions/...`).
