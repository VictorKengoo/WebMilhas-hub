# Banco de dados

O WebMilhas usa **PostgreSQL** via **Prisma** com **migrations versionadas**.
Em produção o Postgres é o do **Supabase** (usado apenas como banco — Auth/Storage/Edge
Functions do Supabase não são usados).

## Variáveis de ambiente

- `DATABASE_URL` — conexão da aplicação. No Supabase, use o **pooler** (pgbouncer,
  porta 6543) com `?pgbouncer=true&connection_limit=1`.
- `DIRECT_URL` — conexão **direta** (porta 5432). Usada apenas por `prisma migrate`.

Veja `.env.example`.

## Desenvolvimento local

```bash
# 1. Subir um Postgres local
docker compose up -d

# 2. No .env, apontar para o Postgres local (ver .env.example, bloco Docker)
#    DATABASE_URL e DIRECT_URL = postgresql://webmilhas:webmilhas@localhost:5432/webmilhas?schema=public

# 3. Aplicar as migrations e gerar o client
npm run db:migrate

# 4. (opcional) Popular usuários de demonstração
npm run db:seed
```

## Produção

```bash
# Aplica migrations já existentes, sem gerar novas (idempotente e seguro em CI/deploy)
npm run db:deploy
```

## Criar uma nova migration

Depois de editar `prisma/schema.prisma`:

```bash
npm run db:migrate -- --name descricao_curta
```

Isso cria `prisma/migrations/<timestamp>_descricao_curta/` e atualiza o banco local.
Faça commit da pasta de migration.

## Notas / dívida técnica conhecida

- Valores monetários estão como `Float` (`DOUBLE PRECISION`). O correto para dinheiro é
  `Decimal`. Migração planejada para a fase de qualidade, junto com testes do escrow.
- Campos que guardam JSON (`notificationPreferences`, `metadata`, `data`, `payload`)
  estão como `String`. Podem virar `Json` nativo do Postgres no futuro.
- Os campos de data `departureDate`/`returnDate`/`paidAt` etc. são `String` por design
  (formato `YYYY-MM-DD` / ISO vindo do app).
