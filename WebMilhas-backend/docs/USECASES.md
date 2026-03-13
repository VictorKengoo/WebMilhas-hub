### Use Cases do WebMilhas Backend

#### 1. Criar anúncio de trecho (Vendedor)

- **Ator**: Vendedor autenticado.
- **Objetivo**: Publicar um anúncio de trecho específico (origem, destino, data).
- **Fluxo**:
  1. Frontend chama `POST /api/listings/trecho`.
  2. Backend valida com `trechoListingSchema` (Application) e monta o registro.
  3. Infrastructure persiste o anúncio no banco (Supabase/PostgreSQL).
  4. Presentation devolve o `ListingDTO` criado ao frontend.

#### 2. Criar anúncio de milhas (Vendedor)

- **Ator**: Vendedor autenticado.
- **Objetivo**: Vender um saldo de milhas de um programa específico.
- **Fluxo**:
  1. Frontend chama `POST /api/listings/milhas`.
  2. Backend valida com `milhasListingSchema` e calcula `price_per_mile`.
  3. Registro é persistido via camada Infrastructure.
  4. Sistema atualiza caches/contagens relacionadas (ex.: anúncios ativos do vendedor).

#### 3. Aplicar Paywall em criação de anúncio

- **Ator**: Vendedor autenticado.
- **Objetivo**: Ver se pode criar anúncio sem cobrança ou se precisa pagar taxa.
- **Fluxo**:
  1. Frontend envia `POST /api/paywall/check`.
  2. Backend verifica:
     - Plano de assinatura (`subscription_plan`).
     - Uso do anúncio gratuito (`has_used_free_ad`).
     - Quantidade de anúncios no mês (função de domínio).
  3. Devolve `PaywallResult` indicando:
     - `allowed: true` (sem cobrança), ou
     - `allowed: false` com `fee` e `feeLabel`.

#### 4. Fluxo de pagamento de anúncio

- **Ator**: Vendedor autenticado.
- **Objetivo**: Pagar a taxa de publicação quando o paywall exigir.
- **Fluxo**:
  1. Frontend chama `POST /api/payments/create`.
  2. Gateway adapter (Infrastructure) cria transação no provedor externo.
  3. Backend devolve instruções (QR code, linha digitável, URL de boleto).
  4. Frontend usa polling em `GET /api/payments/status/:id` até `completed` ou `failed`.
  5. Em caso de `completed`, `POST /api/paywall/record-payment` registra a transação e libera anúncio.

#### 5. Autenticação de usuário

- **Ator**: Usuário (Comprador/Vendedor).
- **Objetivo**: Entrar no sistema com e-mail e senha (ou OAuth via frontend).
- **Fluxo**:
  1. Frontend chama `POST /api/auth/signin` com credenciais.
  2. Caso de uso Application verifica credenciais (futuro: IUserRepository).
  3. Infrastructure valida usuário e hash de senha (ou delega ao Supabase Auth).
  4. JWT é gerado/validado; cookie HttpOnly opcional.
  5. Rota `GET /api/auth/me` usa o token (Bearer ou cookie) para devolver usuário e perfil.
