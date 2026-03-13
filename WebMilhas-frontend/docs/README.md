# WebMilhas Frontend - Documentação

Aplicação React do marketplace WebMilhas (compra e venda de milhas aéreas e trechos de passagens).

## Índice

- [Arquitetura](./ARCHITECTURE.md) - Estrutura do código e camadas da aplicação
- [Funcionalidades](./FEATURES.md) - Features implementadas e planejadas
- [Componentes](./COMPONENTS.md) - Documentação dos componentes React
- [Guia de Desenvolvimento](./DEVELOPMENT.md) - Setup e boas práticas
- [Usabilidade](./USABILIDADE.md) - Perfis de usuário e fluxos da interface
- [Roadmap](./TODO.md) - Roadmap de desenvolvimento

## Stack

| Categoria | Tecnologia |
|-----------|------------|
| Framework | React 18 + TypeScript |
| Build | Vite |
| Estilização | Tailwind CSS |
| Componentes UI | shadcn/ui (Radix UI) |
| Roteamento | React Router DOM v6 |
| Estado servidor | TanStack Query |
| Integração | API Backend (apiFetch) + Supabase Auth (login/OAuth) |

## Estrutura do repositório

```
src/
├── components/     # Componentes React (ui/ + domínio)
├── data/           # Dados mock e constantes
├── hooks/          # Custom hooks
├── integrations/   # Supabase (apenas auth)
├── lib/            # Utilitários e api.ts (cliente da API)
├── pages/          # Páginas/rotas
├── stores/         # Estado global (Zustand)
└── types/          # Tipos TypeScript
```
