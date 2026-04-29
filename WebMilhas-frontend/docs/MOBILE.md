# WebMilhas como aplicativo mobile

O frontend é uma **PWA (Progressive Web App)**:

- **Android (Chrome)**: ao abrir o site, pode aparecer “Instalar app” ou use o menu ⋮ → **Instalar app**.
- **iPhone (Safari)**: **Compartilhar** → **Adicionar à Tela de Início**.

Depois de instalado, o app abre em tela cheia (sem barra do navegador), com ícone na grade de apps.

## Build e deploy

1. `npm run frontend:build`
2. Sirva a pasta `dist` por **HTTPS** (obrigatório para PWA em produção).
3. O service worker só funciona em HTTPS ou `localhost`.

## Ícones do app

Para trocar o ícone da loja/tela inicial:

```bash
npm run pwa:icons
```

Edite `scripts/generate-pwa-icons.mjs` (cores/forma) ou substitua `public/pwa-192x192.png` e `public/pwa-512x512.png` por arte final (512×512 recomendado).

## App nas lojas (Play Store / App Store)

A PWA já cobre a maior parte dos usuários. Para publicar nas lojas, o passo usual é envolver o build com **Capacitor** (Android/iOS). Posso detalhar no repositório se quiser essa etapa.
