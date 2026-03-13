# Entidades e Modelos de Dados

## Diagrama de Entidades

```
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│     User     │       │   Listing    │       │    Review    │
├──────────────┤       ├──────────────┤       ├──────────────┤
│ id           │◄──────│ sellerId     │       │ id           │
│ email        │       │ seller       │───────│ listingId    │
│ name         │       │ status       │       │ reviewerId   │
│ type         │       │ listingType  │       │ reviewedUserId│
│ phone        │       │ title        │       │ rating       │
│ reputationScore│     │ priceTotal   │       │ comment      │
│ reviewsReceived│◄────│ airline      │       │ createdAt    │
│ avatar       │       │ ...          │       └──────────────┘
│ createdAt    │       └──────────────┘
└──────────────┘
        │
        │        ┌──────────────┐       ┌──────────────┐
        │        │ Conversation │       │   Message    │
        │        ├──────────────┤       ├──────────────┤
        └───────►│ buyerId      │       │ id           │
                 │ sellerId     │◄──────│ conversationId│
                 │ listingId    │       │ senderId     │
                 │ messages     │───────│ content      │
                 │ createdAt    │       │ isRead       │
                 │ updatedAt    │       │ createdAt    │
                 └──────────────┘       └──────────────┘
```

## Entidades Principais

### User (Usuário)

Representa um usuário da plataforma, podendo ser comprador ou vendedor.

```typescript
interface User {
  id: string;              // UUID único do usuário
  email: string;           // Email (único)
  name: string;            // Nome de exibição
  type: UserType;          // 'PF' (Pessoa Física) ou 'PJ' (Pessoa Jurídica)
  phone?: string;          // Telefone (opcional)
  reputationScore: number; // Pontuação de reputação (0-5)
  reviewsReceived: Review[]; // Avaliações recebidas
  avatar?: string;         // URL do avatar
  createdAt: Date;         // Data de criação
}

type UserType = 'PF' | 'PJ';
```

**Regras de Negócio:**
- `reputationScore` é calculado pela média das avaliações recebidas
- Usuários PJ podem ter requisitos adicionais de verificação
- Email deve ser único no sistema

---

### Listing (Anúncio)

Representa um anúncio de venda de milhas ou trecho.

```typescript
interface Listing {
  id: string;              // UUID único do anúncio
  sellerId: string;        // ID do vendedor
  seller: User;            // Objeto do vendedor
  status: ListingStatus;   // Status do anúncio
  listingType: ListingType; // Tipo: 'trecho' ou 'milhas'
  title: string;           // Título do anúncio
  description?: string;    // Descrição detalhada
  priceTotal: number;      // Preço total em BRL
  airline: Airline;        // Companhia aérea

  // Campos específicos para TRECHO
  origin?: string;         // Cidade de origem
  originCode?: string;     // Código IATA origem (ex: GRU)
  destination?: string;    // Cidade de destino
  destinationCode?: string; // Código IATA destino
  departureDate?: Date;    // Data de partida
  returnDate?: Date;       // Data de retorno (se ida e volta)
  isRoundTrip?: boolean;   // Se é ida e volta
  cabinClass?: CabinClass; // Classe da cabine
  passengers?: number;     // Número de passageiros

  // Campos específicos para MILHAS
  mileageQuantity?: number; // Quantidade de milhas
  isMileageHidden: boolean; // Se quantidade está oculta
  pricePerMile?: number;   // Preço por 1000 milhas

  createdAt: Date;         // Data de criação
  expiresAt?: Date;        // Data de expiração
}

type ListingStatus = 'Active' | 'Sold' | 'Pending';
type ListingType = 'trecho' | 'milhas';
```

**Tipos de Anúncio:**

| Tipo | Descrição | Campos Obrigatórios |
|------|-----------|---------------------|
| `trecho` | Passagem/rota específica | origin, destination, departureDate, cabinClass |
| `milhas` | Quantidade de milhas | mileageQuantity OU isMileageHidden |

---

### Airline (Companhia Aérea)

Enum de companhias aéreas suportadas.

```typescript
type Airline = 
  | 'LATAM' 
  | 'GOL' 
  | 'Azul' 
  | 'Smiles' 
  | 'TudoAzul' 
  | 'Multiplus'
  | 'American Airlines'
  | 'TAP'
  | 'United';
```

---

### CabinClass (Classe da Cabine)

```typescript
type CabinClass = 'economy' | 'premium_economy' | 'business' | 'first';

const cabinClassLabels: Record<CabinClass, string> = {
  economy: 'Econômica',
  premium_economy: 'Premium Economy',
  business: 'Executiva',
  first: 'Primeira Classe',
};
```

---

### Review (Avaliação)

Avaliação de um usuário após uma transação.

```typescript
interface Review {
  id: string;              // UUID único
  listingId: string;       // Anúncio relacionado
  reviewerId: string;      // Quem avaliou
  reviewer: User;          // Objeto do avaliador
  reviewedUserId: string;  // Quem foi avaliado
  rating: 1 | 2 | 3 | 4 | 5; // Nota (1-5 estrelas)
  comment: string;         // Comentário
  createdAt: Date;         // Data da avaliação
}
```

---

### Conversation (Conversa)

Thread de mensagens entre comprador e vendedor.

```typescript
interface Conversation {
  id: string;              // UUID único
  listingId: string;       // Anúncio relacionado
  listing: Listing;        // Objeto do anúncio
  buyerId: string;         // ID do comprador
  buyer: User;             // Objeto do comprador
  sellerId: string;        // ID do vendedor
  seller: User;            // Objeto do vendedor
  messages: Message[];     // Lista de mensagens
  createdAt: Date;         // Início da conversa
  updatedAt: Date;         // Última atualização
}
```

---

### Message (Mensagem)

Mensagem individual dentro de uma conversa.

```typescript
interface Message {
  id: string;              // UUID único
  conversationId: string;  // ID da conversa
  senderId: string;        // Quem enviou
  sender: User;            // Objeto do remetente
  content: string;         // Conteúdo da mensagem
  createdAt: Date;         // Data de envio
  isRead: boolean;         // Se foi lida
}
```

---

## Filtros de Busca

```typescript
interface ListingFilters {
  search?: string;         // Busca textual
  listingType?: ListingType; // Tipo de anúncio
  airline?: Airline;       // Companhia aérea
  sellerType?: UserType;   // Tipo de vendedor
  minPrice?: number;       // Preço mínimo
  maxPrice?: number;       // Preço máximo
  minMiles?: number;       // Milhas mínimas
  maxMiles?: number;       // Milhas máximas
  status?: ListingStatus;  // Status do anúncio
  origin?: string;         // Origem
  destination?: string;    // Destino
  cabinClass?: CabinClass; // Classe
}
```

---

## Relacionamentos

| Entidade A | Relação | Entidade B |
|------------|---------|------------|
| User | 1:N | Listing (como seller) |
| User | 1:N | Review (como reviewer) |
| User | 1:N | Review (como reviewed) |
| User | 1:N | Conversation (como buyer) |
| User | 1:N | Conversation (como seller) |
| Listing | 1:N | Conversation |
| Listing | 1:N | Review |
| Conversation | 1:N | Message |
| User | 1:N | Message (como sender) |
