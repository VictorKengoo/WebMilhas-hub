import { Jimp } from "jimp";
import { mkdir } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, "..", "public");
const primary = 0x0ea5e9ff; // sky-500

async function makeIcon(size, name) {
  const img = new Jimp({ width: size, height: size, color: primary });
  // Simple "W" bar in white for recognition at small sizes
  const white = 0xffffffff;
  const margin = Math.floor(size * 0.22);
  const barW = Math.floor(size * 0.12);
  const h = size - 2 * margin;
  for (let x = margin; x < margin + barW; x++)
    for (let y = margin; y < margin + h; y++) img.setPixelColor(white, x, y);
  for (let x = margin + barW * 2; x < margin + barW * 3; x++)
    for (let y = margin; y < margin + h; y++) img.setPixelColor(white, x, y);
  for (let x = margin + barW * 4; x < margin + barW * 5; x++)
    for (let y = margin; y < margin + h; y++) img.setPixelColor(white, x, y);
  await img.write(join(publicDir, name));
}

await mkdir(publicDir, { recursive: true });
await makeIcon(192, "pwa-192x192.png");
await makeIcon(512, "pwa-512x512.png");
console.log("PWA icons written to public/");
