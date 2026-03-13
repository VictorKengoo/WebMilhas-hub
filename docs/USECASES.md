### Use Cases do WebMilhas Hub

#### 1. Criar anúncio de trecho (Vendedor)

- **Ator**: Vendedor autenticado.
- **Objetivo**: Publicar um anúncio de trecho específico (origem, destino, data).
- **Fluxo**:
  1. Vendedor acessa a tela de criação de anúncio.
  2. Preenche os dados do trecho (origem, destino, datas, cabine, passageiros, valor).
  3. Frontend usa `useCreateTrechoListing` → chama `POST /api/listings/trecho`.
  4. Backend valida com `trechoListingSchema` (Domain/Application) e monta o registro.
  5. Infrastructure persiste o anúncio no banco relacional (PostgreSQL/Prisma).
  6. Presentation devolve o `ListingDTO` criado ao frontend.

#### 2. Criar anúncio de milhas (Vendedor)

- **Ator**: Vendedor autenticado.
- **Objetivo**: Vender um saldo de milhas de um programa específico.
- **Fluxo**:
  1. Vendedor informa programa, quantidade de milhas e preço desejado.
  2. Frontend usa `useCreateMilhasListing` → `POST /api/listings/milhas`.
  3. Backend valida com `milhasListingSchema` e calcula `price_per_mile`.
  4. Registro é persistido via repositório da camada Infrastructure.
  5. Sistema atualiza caches/contagens relacionadas (ex.: anúncios ativos do vendedor).

#### 3. Aplicar Paywall em criação de anúncio

- **Ator**: Vendedor autenticado.
- **Objetivo**: Ver se pode criar anúncio sem cobrança ou se precisa pagar taxa.
- **Fluxo**:
  1. Frontend chama `checkPaywall(userId, mileageQuantity)`.
  2. `usePaywall` envia `POST /api/paywall/check`.
  3. Backend verifica:
     - Plano de assinatura (`subscription_plan`).
     - Uso do anúncio gratuito (`has_used_free_ad`).
     - Quantidade de anúncios no mês (função de domínio).
  4. Devolve `PaywallResult` indicando:
     - `allowed: true` (sem cobrança), ou
     - `allowed: false` com `fee` e `feeLabel`.

#### 4. Fluxo de pagamento de anúncio

- **Ator**: Vendedor autenticado.
- **Objetivo**: Pagar a taxa de publicação quando o paywall exigir.
- **Fluxo**:
  1. Frontend exibe modal de pagamento e coleta método (Pix/cartão/boleto).
  2. Chama `createPayment` → `POST /api/payments/create`.
  3. Gateway adapter (Infrastructure) cria transação no provedor externo.
  4. Backend devolve instruções (QR code, linha digitável, URL de boleto).
  5. Frontend usa `pollPaymentStatus` para acompanhar até `completed` ou `failed`.
  6. Em caso de `completed`, `recordPayment` registra a transação e libera anúncio.

#### 5. Autenticação de usuário

- **Ator**: Usuário (Comprador/Vendedor).
- **Objetivo**: Entrar no sistema com e-mail e senha.
- **Fluxo**:
  1. Usuário envia credenciais pela tela de login.
  2. Frontend chama `useAuthStore().signIn` → `POST /api/auth/signin`.
  3. Caso de uso Application verifica credenciais via `IUserRepository` (Domínio).
  4. Infrastructure usa Prisma/PostgreSQL para buscar o usuário e validar hash de senha.
  5. Security gera JWT e o grava em cookie HttpOnly.
  6. Rota `/api/auth/me` usa o token para restaurar o contexto autenticado no frontend.

