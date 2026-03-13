### Frontend App

Esta pasta é o alvo planejado para o frontend (`React` + `Vite`) do WebMilhas Hub.

No momento, o código gerado pelo Lovable ainda está na raiz do repositório (`src/`, `index.html`, etc.).

Próximos passos recomendados:

- Mover gradualmente:
  - `src/` → `apps/frontend/src/`
  - `index.html`, `vite.config.*`, `tsconfig.*` → `apps/frontend/`
  - `package.json` específico do frontend → `apps/frontend/package.json`
- Ajustar os scripts no `turbo.json` para rodar `dev`, `build` e `test` a partir daqui.

