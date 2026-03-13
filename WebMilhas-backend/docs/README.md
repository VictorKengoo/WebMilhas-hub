# WebMilhas Backend - Documentação

API REST do marketplace WebMilhas (compra e venda de milhas aéreas e trechos de passagens).

## Índice

- [Arquitetura Técnica](./ARQUITETURA_TECNICA.md) - Clean Architecture e camadas do backend
- [Entidades e Modelos](./ENTITIES.md) - Modelos de dados e regras de negócio
- [Use Cases](./USECASES.md) - Fluxos e contratos da API
- [Roadmap](./TODO.md) - Roadmap de desenvolvimento

## Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** Express
- **Validação:** Zod
- **Banco:** PostgreSQL (Supabase) + cliente server-side
- **Auth:** JWT (Supabase) via middleware

## Estrutura do repositório

```
src/
├── domain/       # Entidades, value objects, interfaces de repositório
├── application/  # Use cases, DTOs, schemas
├── infrastructure/ # Supabase admin, adapters
├── presentation/ # server.ts, routes, middlewares
└── server.ts     # Entry point
```
