# Documentação de Componentes

## Componentes de Domínio

### ListingCard

Card de exibição de anúncios de milhas ou trechos.

**Localização:** `src/components/ListingCard.tsx`

**Props:**
```typescript
interface ListingCardProps {
  listing: Listing;
}
```

**Características:**
- Exibe informações resumidas do anúncio
- Visual diferente para tipo `trecho` vs `milhas`
- Cores por companhia aérea
- Link para página de detalhes

**Exemplo de Uso:**
```tsx
<ListingCard listing={listing} />
```

---

### SearchFilters

Componente de filtros para busca de anúncios.

**Localização:** `src/components/SearchFilters.tsx`

**Props:**
```typescript
interface SearchFiltersProps {
  filters: ListingFilters;
  onFiltersChange: (filters: ListingFilters) => void;
  totalResults: number;
}
```

**Características:**
- Mobile: Sheet lateral
- Desktop: Sidebar fixa
- Filtros: airline, sellerType, priceRange
- Badges de filtros ativos

---

### ReputationBadge

Badge de reputação do vendedor com detalhes de reviews.

**Localização:** `src/components/ReputationBadge.tsx`

**Props:**
```typescript
interface ReputationBadgeProps {
  score: number;           // 0-5
  reviews: Review[];       // Lista de avaliações
  sellerName: string;      // Nome do vendedor
  size?: 'sm' | 'md' | 'lg';
  showDetails?: boolean;   // Mostrar modal de detalhes
}
```

**Cores por Score:**
- 4-5: Verde (positivo)
- 3-3.9: Amarelo (neutro)
- 0-2.9: Vermelho (negativo)

---

### AppHeader

Navegação principal do aplicativo.

**Localização:** `src/components/AppHeader.tsx`

**Características:**
- Logo com link para home
- Botões de navegação
- Responsivo (ícones em mobile)

---

### BottomNav

Navegação inferior para mobile.

**Localização:** `src/components/BottomNav.tsx`

**Características:**
- Fixo no rodapé
- Ícones com labels
- Destaque do item ativo

---

## Componentes UI (shadcn/ui)

Componentes base do design system, localizados em `src/components/ui/`.

### Componentes de Input

| Componente | Uso |
|------------|-----|
| `Button` | Ações primárias e secundárias |
| `Input` | Campos de texto |
| `Select` | Seleção de opções |
| `Slider` | Seleção de range |
| `Checkbox` | Seleção múltipla |
| `Switch` | Toggle on/off |
| `Textarea` | Texto longo |

### Componentes de Feedback

| Componente | Uso |
|------------|-----|
| `Toast` | Notificações temporárias |
| `Alert` | Mensagens de alerta |
| `Badge` | Labels e status |
| `Progress` | Indicador de progresso |
| `Skeleton` | Loading state |

### Componentes de Layout

| Componente | Uso |
|------------|-----|
| `Card` | Container de conteúdo |
| `Dialog` | Modais |
| `Sheet` | Painel lateral |
| `Tabs` | Navegação por abas |
| `Accordion` | Conteúdo expansível |
| `Separator` | Divisores visuais |

### Componentes de Navegação

| Componente | Uso |
|------------|-----|
| `NavigationMenu` | Menu de navegação |
| `DropdownMenu` | Menu dropdown |
| `Breadcrumb` | Trilha de navegação |
| `Pagination` | Paginação |

---

## Padrões de Uso

### Imports

```typescript
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import ListingCard from '@/components/ListingCard';
import { SearchFilters } from '@/components/SearchFilters';
```

### Estilização

- Use classes do Tailwind com tokens semânticos (`bg-primary`, `text-primary-foreground`).
- Evite cores hardcoded.

### Responsividade

- Mobile-first com breakpoints (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`).

---

## Criando Novos Componentes

- Props tipadas com TypeScript
- Suporte a `className` e uso de `cn()` para merge de classes
- Tokens semânticos do design system
- Considerar loading/error e acessibilidade (aria-labels, roles)
