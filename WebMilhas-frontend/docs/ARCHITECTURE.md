# Arquitetura do WebMilhas Frontend

## Visão Geral da Arquitetura

O frontend é uma aplicação React SPA (Single Page Application) que consome a **API do WebMilhas Backend** para dados e usa **Supabase Auth** apenas para login (email/senha e OAuth).

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND (React)                        │
├─────────────────────────────────────────────────────────────┤
│  Pages          │  Components      │  Hooks                 │
│  - Home         │  - ListingCard   │  - useToast            │
│  - Search       │  - SearchFilters │  - useMobile           │
│  - Profile      │  - Header        │  - useListings         │
│  - Messages     │  - BottomNav     │  - useAuth             │
│  - CreateListing│  - ReputationBadge│                        │
└─────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┴───────────────┐
              ▼                               ▼
┌─────────────────────────┐     ┌─────────────────────────┐
│   WebMilhas Backend     │     │   Supabase Auth         │
│   (API REST)            │     │   (login, OAuth, token) │
└─────────────────────────┘     └─────────────────────────┘
```

## Camadas da Aplicação

### 1. Camada de Apresentação (UI)

**Componentes UI Base (`src/components/ui/`)**
- Componentes do shadcn/ui customizados
- Design system em `index.css` e `tailwind.config.ts`
- CSS variables para temas (light/dark mode)

**Componentes de Domínio (`src/components/`)**
- `ListingCard` - Card de exibição de anúncios
- `SearchFilters` - Filtros de busca
- `ReputationBadge` - Badge de reputação do vendedor
- `AppHeader` - Navegação principal
- `BottomNav` - Navegação mobile

### 2. Camada de Páginas (Routes)

| Rota | Componente | Descrição |
|------|------------|-----------|
| `/` | `Landing` / `Home` | Home e listagem |
| `/search` | `Search` | Busca avançada |
| `/listing/:id` | `ListingDetail` | Detalhes do anúncio |
| `/create-listing` | `CreateListing` | Criar novo anúncio |
| `/profile` | `Profile` | Perfil do usuário |
| `/seller/:id` | `SellerProfile` | Perfil do vendedor |
| `/messages` | `Messages` | Central de mensagens |

### 3. Camada de Dados

**Estado Local**
- React useState para estado de componentes
- Zustand para estado global (auth, tema, filtros)

**Estado do Servidor**
- TanStack Query para cache e sincronização
- Cliente de API (`src/lib/api.ts`) com `apiFetch()` – envia Bearer token (Supabase session) para o backend

**Dados estáticos (`src/data/`)**
- `airports.ts` – lista de aeroportos

### 4. Camada de Integração

**API Backend (`src/lib/api.ts`)**
- `apiFetch(path, init)` – chama a API com credenciais e Authorization Bearer
- `apiJson(res)` – parse da resposta JSON

**Supabase (`src/integrations/supabase/`)**
- Uso apenas para Auth: `getSession()`, `signInWithOAuth()`, `signOut()`, `setSession()`
- Token da sessão é enviado ao backend em todas as requisições

## Padrões de Código

### Estrutura de Componentes

```typescript
// Imports
import { useState } from 'react';
import { ComponenteUI } from '@/components/ui/componente';

// Types
interface MeuComponenteProps {
  prop1: string;
  prop2?: number;
}

// Component
const MeuComponente = ({ prop1, prop2 }: MeuComponenteProps) => {
  const [estado, setEstado] = useState<string>('');
  const handleAction = () => { /* ... */ };
  return (
    <div className="classe-tailwind">
      {/* JSX */}
    </div>
  );
};

export default MeuComponente;
```

### Nomenclatura

| Tipo | Convenção | Exemplo |
|------|-----------|---------|
| Componentes | PascalCase | `ListingCard.tsx` |
| Hooks | camelCase com `use` | `useToast.ts` |
| Utilitários | camelCase | `utils.ts` |
| Types | PascalCase | `Listing`, `User` |
| Constantes | UPPER_SNAKE_CASE | `MAX_PRICE` |

## Fluxo de Dados

```
User Action
    │
    ▼
Component Event Handler
    │
    ▼
apiFetch() → Backend API (com Bearer token)
    │
    ▼
TanStack Query Cache Update
    │
    ▼
Component Re-render
```

## Design System

### Tokens de Cor (CSS Variables)

```css
--background    /* Cor de fundo principal */
--foreground    /* Cor de texto principal */
--primary       /* Cor primária da marca */
--secondary     /* Cor secundária */
--muted         /* Elementos menos proeminentes */
--accent        /* Destaques e CTAs */
--destructive   /* Ações destrutivas/erros */
```

### Breakpoints Responsivos

| Nome | Tamanho | Uso |
|------|---------|-----|
| `sm` | 640px | Mobile landscape |
| `md` | 768px | Tablet |
| `lg` | 1024px | Desktop pequeno |
| `xl` | 1280px | Desktop |
| `2xl` | 1536px | Desktop grande |
