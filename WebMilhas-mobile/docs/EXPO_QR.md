# Não aparece QR code no terminal?

## Por quê?

No **terminal integrado** do Cursor/VS Code o Expo muitas vezes **não desenha o QR** (o processo não é um TTY completo).

## O que fazer

### A) Digitar URL no Expo Go (mais confiável)

1. Suba o projeto: `npm run start`
2. No PC, em **outro** terminal: `npm run url`
3. Copie a linha `exp://192.168.x.x:8081`
4. No celular: **Expo Go** → **Digitar URL** (Enter URL) → cole

Celular e PC na **mesma rede Wi‑Fi**.

### B) Terminal do Windows (QR pode aparecer)

Abra **Prompt de Comando** ou **Windows Terminal** (fora do Cursor), vá na pasta do app e:

```bash
cd WebMilhas-mobile
npm run start
```

### C) Tunnel (celular em 4G / outra rede)

```bash
npm run start:tunnel
```

Espere o ngrok subir; o Expo mostra um link `exp://...` — use **Digitar URL** com esse link.

### D) Emulador Android no PC

```bash
adb reverse tcp:8081 tcp:8081
npm run start
```

No Expo Go do emulador use: `exp://127.0.0.1:8081`

### E) QR maior no próprio Cursor (opcional)

```bash
npm i -D qrcode-terminal
npm run url
```

O script imprime um QR ASCII com a URL da sua rede local.
