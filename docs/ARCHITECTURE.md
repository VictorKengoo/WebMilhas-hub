# Arquitetura do WebMilhas

## Visão Geral da Arquitetura

O WebMilhas segue uma arquitetura de aplicação React SPA (Single Page Application) com backend serverless via Lovable Cloud.

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND (React)                        │
├─────────────────────────────────────────────────────────────┤
│  Pages          │  Components      │  Hooks                 │
│  - Index        │  - ListingCard   │  - useToast            │
│  - Search       │  - SearchFilters │  - useMobile           │
│  - Profile      │  - Header        │  - useQuery            │
│  - Messages     │  - BottomNav     │                        │
│  - CreateListing│  - ReputationBadge                        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    LOVABLE CLOUD (Backend)                   │
├─────────────────────────────────────────────────────────────┤
│  Database (PostgreSQL)  │  Auth  │  Storage  │  Edge Funcs  │
└─────────────────────────────────────────────────────────────┘
```

## Camadas da Aplicação

### 1. Camada de Apresentação (UI)

**Componentes UI Base (`src/components/ui/`)**
- Componentes do shadcn/ui customizados
- Seguem o design system definido em `index.css` e `tailwind.config.ts`
- Uso de CSS variables para temas (light/dark mode)

**Componentes de Domínio (`src/components/`)**
- `ListingCard` - Card de exibição de anúncios
- `SearchFilters` - Filtros de busca
- `ReputationBadge` - Badge de reputação do vendedor
- `Header` / `AppHeader` - Navegação principal
- `BottomNav` - Navegação mobile

### 2. Camada de Páginas (Routes)

| Rota | Componente | Descrição |
|------|------------|-----------|
| `/` | `Index` | Home com listagem de anúncios |
| `/search` | `Search` | Busca avançada |
| `/listing/:id` | `ListingDetail` | Detalhes do anúncio |
| `/create-listing` | `CreateListing` | Criar novo anúncio |
| `/profile` | `Profile` | Perfil do usuário |
| `/seller/:id` | `SellerProfile` | Perfil do vendedor |
| `/messages` | `Messages` | Central de mensagens |

### 3. Camada de Dados

**Estado Local**
- React useState para estado de componentes
- React Context (se necessário) para estado compartilhado

**Estado do Servidor**
- TanStack Query para cache e sincronização
- Supabase Client para comunicação com backend

**Dados Mock (`src/data/`)**
- `mockData.ts` - Dados de exemplo para desenvolvimento
- `airports.ts` - Lista de aeroportos

### 4. Camada de Integração

**Supabase Client (`src/integrations/supabase/`)**
- `client.ts` - Instância configurada do cliente
- `types.ts` - Tipos gerados automaticamente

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
  // Hooks
  const [estado, setEstado] = useState<string>('');
  
  // Handlers
  const handleAction = () => {
    // lógica
  };
  
  // Render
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
API Call (Supabase) / State Update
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
