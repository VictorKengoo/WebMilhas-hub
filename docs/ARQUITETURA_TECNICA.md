### Arquitetura Técnica do WebMilhas Hub

#### Visão geral de pastas

- `apps/`
  - `frontend/`: aplicação React/Vite (código do Lovable será migrado para cá).
  - `backend/`: API Node.js/Express organizada em camadas de Clean Architecture.
- `packages/`
  - `database/`: módulo de banco de dados usando Prisma + PostgreSQL.
  - `types/`: DTOs e tipagens globais compartilhadas entre frontend/backend.
  - `ui/`: biblioteca opcional de componentes visuais reutilizáveis.
- `turbo.json`: orquestra builds e comandos usando Turborepo.
- `package.json`: raiz do monorepo, com workspaces e dependências globais.

#### Backend em Clean Architecture

- **Domain (`apps/backend/src/domain`)**
  - Entidades (ex.: `Listing`, `Bid`, `Wallet`).
  - Value Objects (ex.: `Money`, `Miles`, `Email`).
  - Interfaces de repositório (ex.: `IListingRepository`, `IUserRepository`).
  - Sem dependência de frameworks, bancos ou HTTP.

- **Application (`apps/backend/src/application`)**
  - Use cases (ex.: `CreateListingUseCase`, `CheckPaywallUseCase`, `ProcessPaymentUseCase`).
  - DTOs de entrada/saída.
  - Orquestra domínio + interfaces de infraestrutura, sem conhecer detalhes técnicos.

- **Infrastructure (`apps/backend/src/infrastructure`)**
  - Implementações concretas de repositórios com Prisma + PostgreSQL.
  - Adapters para gateways de pagamento (Pagar.me/Asaas/etc).
  - Conectores de mensageria (Kafka, SQS) e HTTP (Axios para APIs externas).
  - Segurança: Bcrypt para hash de senha, JWT para autenticação.

- **Presentation (`apps/backend/src/presentation`)**
  - `server.ts`: configuração do Express, middlewares globais e montagem de rotas.
  - `routes/`: definição dos endpoints REST que chamam os use cases.
  - `controllers/` (futuro): tradução de HTTP ↔ DTOs da aplicação.
  - `middlewares/`: autenticação, validação com Zod, tratamento de erros e observabilidade.

#### Tecnologias principais

- **Frontend**
  - React + Vite.
  - TypeScript.
  - shadcn-ui, Radix UI, Tailwind CSS.
  - React Query para dados assíncronos.

- **Backend**
  - Node.js + Express.
  - TypeScript.
  - Zod para validação.
  - Arquitetura em camadas (Domain, Application, Infrastructure, Presentation).

- **Banco de Dados**
  - **Relacional**: PostgreSQL (principal fonte de verdade).
  - **Não relacional/cache**: Redis (sessões, rate limiting, cache).
  - Prisma como ORM no pacote `@webmilhas/database`.

