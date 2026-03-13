# Arquitetura Técnica - WebMilhas Backend

## Visão geral

Este repositório contém a API Node.js/Express do WebMilhas, organizada em camadas de **Clean Architecture**.

## Estrutura de pastas

```
src/
├── domain/          # Camada de domínio
├── application/     # Casos de uso e DTOs
├── infrastructure/  # Acesso a dados e serviços externos
├── presentation/    # HTTP (Express, rotas, middlewares)
└── server.ts        # Entry point
```

## Camadas

### Domain (`src/domain`)

- Entidades (ex.: `Listing`, `Bid`, `Wallet`).
- Value Objects (ex.: `Money`, `Miles`, `Email`).
- Interfaces de repositório (ex.: `IListingRepository`, `IUserRepository`).
- **Sem dependência** de frameworks, bancos ou HTTP.

### Application (`src/application`)

- Use cases (ex.: `CreateListingUseCase`, `CheckPaywallUseCase`, `ProcessPaymentUseCase`).
- DTOs de entrada/saída.
- Schemas de validação (Zod).
- Orquestra domínio + interfaces de infraestrutura, sem conhecer detalhes técnicos.

### Infrastructure (`src/infrastructure`)

- Implementações concretas (ex.: cliente Supabase com service role).
- Adapters para gateways de pagamento (Pagar.me/Asaas/etc).
- Conectores de mensageria (Kafka, SQS) e HTTP (Axios para APIs externas).
- Segurança: Bcrypt para hash de senha, JWT para autenticação.

### Presentation (`src/presentation`)

- `server.ts`: configuração do Express, middlewares globais e montagem de rotas.
- `routes/`: definição dos endpoints REST.
- `middleware/`: autenticação (JWT), validação, tratamento de erros.

## Tecnologias

- **Runtime:** Node.js com TypeScript.
- **HTTP:** Express.
- **Validação:** Zod.
- **Banco:** PostgreSQL via Supabase (cliente server-side).
- **Auth:** Verificação de JWT (Supabase) no middleware; sessão opcional em cookie.
