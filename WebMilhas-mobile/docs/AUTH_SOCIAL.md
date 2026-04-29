# Login Google / Facebook / Apple (mobile)

## Backend (`.env`)

```
GOOGLE_WEB_CLIENT_ID=xxxx.apps.googleusercontent.com
```

Mesmo ID do tipo **Web application** no Google Cloud (é quem assina o `id_token` no Expo).

## Mobile (`.env`)

- `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` — obrigatório para Google.
- `EXPO_PUBLIC_FACEBOOK_APP_ID` — para Facebook; no painel Facebook adicione **URIs de redirecionamento OAuth válidos** iguais ao que o Expo imprime (ex.: `https://auth.expo.io/@user/webmilhas-mobile` ou `exp://...`).

## Apple

- Só no **iOS**; plugin `expo-apple-authentication` já no `app.json`.
- No Apple Developer: capability **Sign In with Apple** no App ID.

## Fluxo

1. **Google:** Expo abre o browser → `id_token` → `POST /api/auth/oauth/google`.
2. **Facebook:** token na URL → `POST /api/auth/oauth/facebook` (precisa e-mail na conta Facebook).
3. **Apple:** `identityToken` → `POST /api/auth/oauth/apple` (JWT decodificado no servidor; em produção valide a assinatura Apple).
