#!/usr/bin/env node
/**
 * No terminal do Cursor o Expo muitas vezes NÃO desenha o QR (não é TTY “real”).
 * Rode: node scripts/print-expo-url.mjs
 * Depois no Expo Go: "Digitar URL" e cole o exp://...
 */
import os from "os";
import { createRequire } from "module";
const require = createRequire(import.meta.url);

const port = process.env.EXPO_PORT || process.env.RCT_METRO_PORT || "8081";

function lanIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === "IPv4" && !net.internal) return net.address;
    }
  }
  return "127.0.0.1";
}

const ip = lanIp();
const expUrl = `exp://${ip}:${port}`;
console.log("\n========== Expo Go (sem QR no terminal) ==========\n");
console.log("1. Deixe o Metro rodando:  npm run start");
console.log("2. Celular na MESMA Wi‑Fi do PC.\n");
console.log("3. Abra Expo Go → \"Digitar URL\" (ou Enter URL) e cole:\n");
console.log("   ", expUrl, "\n");
console.log("4. Ou abra no PC (emulador Android):\n");
console.log("   adb reverse tcp:" + port + " tcp:" + port);
console.log("   exp://127.0.0.1:" + port, "\n");
console.log("5. Tunnel (funciona fora do Wi‑Fi; demora um pouco na 1ª vez):\n");
console.log("   npm run start:tunnel\n");
try {
  const qrcode = require("qrcode-terminal");
  console.log("QR (se aparecer torto, use a URL acima):\n");
  qrcode.generate(expUrl, { small: true });
} catch {
  console.log("(Opcional) npm i -D qrcode-terminal  →  QR maior neste script.\n");
}
