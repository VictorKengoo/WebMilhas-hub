# WebMilhas Mobile (Expo)

App **React Native** completo ligado ao **WebMilhas-backend** (mesma API do web).

**Expo SDK 52** — alinhado ao **Expo Go** da App Store / Play Store. (O template novo vinha em SDK 55 e o Expo Go da loja ainda não acompanhava → erro “incompatible”.)

Se der cache antigo: `npx expo start --clear`

## Funcionalidades

| Área | O que faz |
|------|-----------|
| **Conta** | Welcome, login, cadastro (PF/PJ), logout, JWT em AsyncStorage |
| **Início (comprador)** | Criar pedido de cotação (origem/destino/data), listar meus pedidos |
| **Início (vendedor)** | Modo “Vender” → lista pedidos **abertos** da API |
| **Pedido / lances** | Detalhe do pedido, lista de lances, comprador **aceita** lance, vendedor **envia lance** |
| **Anúncios** | Lista `GET /listings`, detalhe do anúncio |
| **Pedidos** | `GET /orders/my` (comprador) — requer Supabase configurado no backend |
| **Mensagens** | Conversas + chat — requer Supabase |
| **Perfil** | Modo comprador/vendedor, saldo de lances, notificações, favoritos, sair |

## Rodar

1. Backend: `cd WebMilhas-backend && npm run dev` (porta **4000**)
2. `.env` no mobile: `EXPO_PUBLIC_API_BASE=http://SEU_IP:4000/api`
3. `cd WebMilhas-mobile && npx expo start`

## Observações

- **Pedidos, mensagens e notificações** dependem do **Supabase** no backend; sem isso essas telas podem vazar vazio ou erro.
- **Prisma** cobre: auth, trip-requests, bids, listings, favorites, lances, notificações (Prisma), etc.

## EAS (lojas)

Quando for publicar: [Expo EAS Build](https://docs.expo.dev/build/introduction/) — gera APK/AAB e IPA.
