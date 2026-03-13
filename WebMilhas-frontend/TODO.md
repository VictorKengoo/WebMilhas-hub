### TODOs de Backend / Migração

- **Auth backend real**
  - Substituir `backend/src/routes/auth.ts` para usar banco relacional (ex.: PostgreSQL + Prisma) para:
    - Criar usuários (`/auth/signup`) com hash de senha seguro (bcrypt/argon2).
    - Validar login (`/auth/signin`) com verificação de senha.
    - Expor `/auth/me` lendo usuário de sessão/JWT real.
  - Implementar emissão e verificação de JWT assinado, guardado em cookie HttpOnly.
  - Implementar fluxo real de redefinição de senha (`/auth/reset-password`) via e-mail.

- **Perfis e dados do usuário**
  - Implementar rotas no backend para:
    - Buscar perfil (`GET /api/profile/:id`).
    - Atualizar perfil (`PATCH /api/profile/:id`), com as mesmas validações do `profileUpdateSchema`.
  - Atualizar `fetchProfile` e `updateProfile` em `src/stores/authStore.ts` para usar essas rotas.
  - Mover toda a leitura de favoritos/notificações (`useUserDataStore`) para o backend.

- **Persistência de anúncios**
  - Substituir os `TODO` em `backend/src/routes/listings.ts` por gravação real em banco:
    - Tabela relacional `listings` em PostgreSQL via Prisma ou ORM equivalente.
    - Associar `seller_id` ao usuário autenticado (não vindo do cliente).

- **Paywall real**
  - Implementar lógica completa de paywall em `backend/src/routes/paywall.ts`:
    - Ler `subscription_plan` e `has_used_free_ad` da tabela `profiles`.
    - Implementar função equivalente a `count_user_monthly_listings` usando SQL/ORM.
    - Persistir `has_used_free_ad` e transações de pagamento em tabelas dedicadas.
  - Atualizar `checkPaywall`, `markFreeAdUsed` e `recordPayment` para refletir estado real.

- **Pagamentos reais**
  - Substituir mocks em `backend/src/routes/payments.ts` por integração com gateway de pagamento (ex.: Pagar.me, Stripe, Mercado Pago).
  - Persistir transações em tabela relacional `payment_transactions`.
  - Implementar webhook de confirmação de pagamento para atualizar status.

- **Tecnologias de banco de dados (decisão)**
  - **Relacional (principal)**: PostgreSQL
    - Usar como fonte de verdade para usuários, perfis, anúncios, transações, notificações.
    - Acessar via Prisma ou outro ORM, com migrações versionadas.
  - **Não relacional / cache**: Redis
    - Usar para sessões, rate limiting, filas curtas e cache de consultas pesadas (ex.: listagens mais acessadas).
  - Revisar, em fases futuras, necessidade de um banco documental (ex.: MongoDB) apenas se surgirem domínios muito flexíveis em estrutura.

- **Frontend ainda acoplado ao Supabase**
  - Identificar e migrar gradualmente todos os usos remanescentes de `supabase` no frontend (`integrations/supabase`) para chamadas ao backend:
    - `useUserDataStore` (favoritos, notificações).
    - Qualquer outro hook de dados (`useListings`, `useOrders`, etc.).

