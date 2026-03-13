# WebMilhas - Documentação do Projeto

## Visão Geral

WebMilhas é um marketplace para compra e venda de milhas aéreas e trechos de passagens. A plataforma conecta vendedores (pessoas físicas e jurídicas) com compradores interessados em adquirir milhas ou passagens aéreas com desconto.

## Índice da Documentação

- [Arquitetura](./ARCHITECTURE.md) - Estrutura do código e tecnologias
- [Entidades e Modelos](./ENTITIES.md) - Modelos de dados e tipos
- [Funcionalidades](./FEATURES.md) - Features implementadas e planejadas
- [Componentes](./COMPONENTS.md) - Documentação dos componentes React
- [Guia de Desenvolvimento](./DEVELOPMENT.md) - Setup e boas práticas

## Stack Tecnológica

| Categoria | Tecnologia |
|-----------|------------|
| Framework | React 18 + TypeScript |
| Build Tool | Vite |
| Estilização | Tailwind CSS |
| Componentes UI | shadcn/ui (Radix UI) |
| Roteamento | React Router DOM v6 |
| Backend | Lovable Cloud (Supabase) |
| State Management | TanStack Query |
| Formulários | React Hook Form + Zod |

## Estrutura de Diretórios

```
src/
├── components/          # Componentes React reutilizáveis
│   ├── ui/             # Componentes base do shadcn/ui
│   └── ...             # Componentes específicos do app
├── data/               # Dados mock e constantes
├── hooks/              # Custom React hooks
├── integrations/       # Integrações externas (Supabase)
├── lib/                # Utilitários e helpers
├── pages/              # Páginas/rotas da aplicação
└── types/              # Definições de tipos TypeScript
```

## Links Úteis

- [Lovable Docs](https://docs.lovable.dev/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [React Router](https://reactrouter.com/)
