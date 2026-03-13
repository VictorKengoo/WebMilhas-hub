# Guia de Desenvolvimento - WebMilhas Frontend

## Setup do Ambiente

### Pré-requisitos

- Node.js 18+
- npm ou bun
- Git

### Instalação

```bash
# Clone o repositório
git clone <repository-url>
cd WebMilhas-frontend

# Instale as dependências
npm install

# Configure o .env (veja Variáveis de Ambiente)
# Inicie o servidor de desenvolvimento
npm run dev
```

### Variáveis de Ambiente

Crie um arquivo `.env` na raiz:

```env
VITE_API_BASE_URL=http://localhost:4000/api
VITE_SUPABASE_URL=<sua-url-supabase>
VITE_SUPABASE_PUBLISHABLE_KEY=<sua-anon-key>
```

- `VITE_API_BASE_URL`: URL base da API do WebMilhas Backend.
- `VITE_SUPABASE_*`: usados apenas para autenticação (login e OAuth).

---

## Scripts Disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run preview` | Preview do build |
| `npm run lint` | Executa linter |

---

## Estrutura de Pastas

```
src/
├── components/          # Componentes React
│   ├── ui/             # shadcn/ui
│   ├── ListingCard.tsx
│   ├── SearchFilters.tsx
│   └── ...
├── data/               # Dados mock e constantes
├── hooks/              # Custom hooks (useListings, useAuth, etc.)
├── integrations/       # Supabase (apenas auth)
│   └── supabase/
├── lib/                # Utilitários e cliente API
│   ├── api.ts         # apiFetch, apiJson
│   └── utils.ts
├── pages/              # Páginas/rotas
├── stores/             # Zustand (authStore, themeStore, etc.)
├── types/              # Definições TypeScript
├── App.tsx
├── index.css
└── main.tsx
```

---

## Convenções de Código

### Nomenclatura

- **Componentes:** PascalCase  
- **Hooks:** camelCase com prefixo `use`  
- **Constantes:** UPPER_SNAKE_CASE  
- **Types/Interfaces:** PascalCase  
- **Funções utilitárias:** camelCase  

### Organização de Imports

```typescript
// 1. React e bibliotecas
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

// 2. Componentes UI
import { Button } from '@/components/ui/button';

// 3. Componentes de domínio
import ListingCard from '@/components/ListingCard';

// 4. Hooks, utils, types
import { useToast } from '@/hooks/use-toast';
import { apiFetch, apiJson } from '@/lib/api';
import type { Listing } from '@/types';
```

### Estilização

- Use tokens semânticos (`bg-background`, `text-foreground`).
- Evite cores hardcoded.
- Mobile-first com breakpoints Tailwind.
- Use `cn()` para classes condicionais.

---

## Trabalhando com Dados

### Chamadas à API (Backend)

Todo dado que vem do servidor deve passar pela API do backend via `apiFetch`:

```typescript
import { apiFetch, apiJson } from '@/lib/api';

const res = await apiFetch('/listings');
if (res.ok) {
  const data = await apiJson(res);
}
```

O token da sessão (Supabase) é adicionado automaticamente no header `Authorization: Bearer <token>`.

### TanStack Query

```typescript
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiFetch, apiJson } from '@/lib/api';

const { data, isLoading } = useQuery({
  queryKey: ['listings'],
  queryFn: async () => {
    const res = await apiFetch('/listings');
    if (!res.ok) throw new Error(await res.text());
    return apiJson(res);
  },
});
```

---

## Criando Novas Features

1. **Tipos** em `src/types/`.
2. **Componentes** em `src/components/`.
3. **Página** em `src/pages/` e rota em `App.tsx`.
4. **Dados:** usar hooks que chamam `apiFetch` (ou criar novo hook em `src/hooks/`).

---

## Boas Práticas

- **Performance:** `React.memo()` onde fizer sentido, lazy load de rotas, paginação.
- **Acessibilidade:** `alt` em imagens, roles ARIA, contraste, teclado.
- **Segurança:** não expor secrets no frontend; validação crítica no backend.

---

## Deploy

- Build: `npm run build` (saída em `dist/`).
- Servir o `dist/` em qualquer host estático ou com SSR conforme sua infra.
- Garantir que `VITE_API_BASE_URL` aponte para a API em produção.
