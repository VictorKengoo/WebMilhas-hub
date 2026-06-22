# Segurança, LGPD e hardening — auditoria e TODO

Stack alinhada: **API + PostgreSQL (Prisma, migrations versionadas)** — sem Supabase no backend (Supabase usado apenas como Postgres gerenciado). Consultas via ORM (parâmetros preparados) — **risco de SQL injection baixo** desde que **não** se use `$queryRawUnsafe` / strings dinâmicas sem bind.

---

## Já aplicado neste repo

| Medida | Onde |
|--------|------|
| Dados em PostgreSQL + Prisma | Todas as rotas antes em Supabase migradas |
| IDs validados (tamanho/cuid) | `orders`, `notifications`, `reviews`, `conversations` |
| HTML strip em mensagens/comentários | `conversations`, `reviews` |
| Review: vendedor = dono do listing | `reviews.ts` POST |
| Conversa: comprador ≠ vendedor no mesmo anúncio | `conversations/start` |
| Pedido GET por ID só participante | `orders/:id` + auth |
| Rate limit API / auth / pagamentos | `middleware/security.ts` + `server.ts` |
| Helmet + CORS restrito | `server.ts` |
| Cookie httpOnly, JWT | `auth.ts` |
| Crédito de lances só servidor + secret admin | `lances/add` |

---

## Vulnerabilidades / riscos (monitorar)

1. **JWT em cookie** — roubo de cookie = sessão roubada → **TODO:** rotação de refresh token, SameSite=strict onde possível, CSRF em mutações se usar cookie sem double-submit.
2. **Rate limit por IP** — atrás de proxy, configurar `trust proxy` e `X-Forwarded-For` → **TODO:** `app.set("trust proxy", 1)` em produção.
3. **Senha mínima 6** — fraca → **TODO:** política 10+ chars, lista de senhas comuns (Have I Been Pwned API opcional).
4. **Pagamento** — webhook exige `PAGSEGURO_WEBHOOK_SECRET`; crédito idempotente (`lancesCredited`). **TODO:** assinatura nativa PagSeguro no corpo, se disponível na API usada.
5. **LANCES_ADMIN_SECRET** — vazamento = crédito infinito → **TODO:** rotacionar segredo, IP allowlist, ou remover rota em prod e usar só job interno.
6. **Exposição de stack traces** — garantir `NODE_ENV=production` e não enviar `error.message` cru ao cliente em rotas sensíveis.
7. **Uploads / ticket_pdf_url** — URL externa pode ser phishing → **TODO:** allowlist de domínios ou storage próprio com scan.

---

## LGPD / dados pessoais — TODO

- [ ] **Mapeamento de dados:** documentar finalidade de email, nome, telefone, bio, mensagens, histórico de lances.
- [ ] **Base legal:** contrato (uso do app) + legítimo interesse onde aplicável; consentimento para marketing.
- [ ] **Retenção:** política de exclusão de contas inativas e logs após N meses.
- [ ] **Direitos do titular:** exportar dados (JSON), corrigir perfil, excluir conta (cascade Prisma já ajuda).
- [ ] **DPO / encarregado** e canal de contato.
- [ ] **Registro de incidentes** (vazamento) e comunicação à ANPD/autoridade quando exigido.
- [x] **Criptografia em repouso** — fornecida pelo Postgres gerenciado (Supabase: criptografia de disco AES-256 por padrão).
- [ ] **Backups** — criptografados, acesso restrito, sem cópias em e-mail pessoal.
- [ ] **Logs** — não logar senha, token completo, CVV; mascarar email em logs de app.
- [ ] **Contrato com hospedagem** (DPA) se dados em cloud.
- [ ] **Privacy Policy / Termos** alinhados ao que o código realmente coleta.

---

## Resposta a incidente (hacking) — TODO operacional

- [ ] Plano de resposta: isolar, preservar logs, trocar segredos (JWT, LANCES_ADMIN_SECRET), notificar usuários se vazamento de dados pessoais.
- [ ] Backup restaurável testado.
- [ ] 2FA para admins (futuro).

---

## Fraude de negócio (além de SQL)

- [ ] Escrow já no código (`escrowService`) — manter testes de concorrência (duplo accept).
- [ ] **TODO:** auditoria append-only de `TokenTransaction` / `LanceTransaction` para disputas.
