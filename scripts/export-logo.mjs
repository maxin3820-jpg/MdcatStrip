import sharp from "sharp";
import { readFileSync, mkdirSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const svgPath   = path.join(__dirname, "..", "logo.svg");
const pubDir    = path.join(__dirname, "..", "public");
const appDir    = path.join(__dirname, "..", "src", "app");

mkdirSync(pubDir, { recursive: true });

const svg = readFileSync(svgPath);

// 1. Full logo — 2400×800 (4× source) for maximum quality
await sharp(svg)
  .resize(2400, 800)
  .png({ quality: 100, compressionLevel: 0 })
  .toFile(path.join(pubDir, "logo.png"));
console.log("✅  public/logo.png          2400 × 800");

// 2. OG image — 1200×400 (standard social share size)
await sharp(svg)
  .resize(1200, 400)
  .png({ quality: 100, compressionLevel: 9 })
  .toFile(path.join(pubDir, "og-logo.png"));
console.log("✅  public/og-logo.png       1200 × 400");

// 3. Favicon — icon-only (crop left 200×200 of the SVG, then resize to 512×512)
// We use a square SVG for the icon
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="20 20 160 160">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#2563EB;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#4338CA;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="shineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#ffffff;stop-opacity:0.15" />
      <stop offset="100%" style="stop-color:#ffffff;stop-opacity:0" />
    </linearGradient>
    <filter id="shadow">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#1e3a8a" flood-opacity="0.35"/>
    </filter>
  </defs>
  <rect x="20" y="20" width="160" height="160" rx="36" ry="36" fill="url(#bgGrad)" filter="url(#shadow)"/>
  <rect x="20" y="20" width="160" height="160" rx="36" ry="36" fill="url(#shineGrad)"/>
  <g transform="translate(20,20) scale(4.444)">
    <path d="M4 28V8L12 20L18 10L24 20L32 8V28"
      stroke="white" stroke-width="3.2"
      stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="18" cy="6" r="2.8" fill="#93C5FD"/>
  </g>
</svg>`;

await sharp(Buffer.from(iconSvg))
  .resize(512, 512)
  .png({ quality: 100, compressionLevel: 9 })
  .toFile(path.join(pubDir, "icon-512.png"));
console.log("✅  public/icon-512.png      512 × 512  (app icon)");

await sharp(Buffer.from(iconSvg))
  .resize(192, 192)
  .png({ quality: 100, compressionLevel: 9 })
  .toFile(path.join(pubDir, "icon-192.png"));
console.log("✅  public/icon-192.png      192 × 192  (PWA icon)");

await sharp(Buffer.from(iconSvg))
  .resize(32, 32)
  .png({ quality: 100, compressionLevel: 9 })
  .toFile(path.join(pubDir, "favicon.png"));
console.log("✅  public/favicon.png       32 × 32    (favicon)");

// Also copy to app dir as Next.js icon
await sharp(Buffer.from(iconSvg))
  .resize(512, 512)
  .png({ quality: 100, compressionLevel: 9 })
  .toFile(path.join(appDir, "icon.png"));
console.log("✅  src/app/icon.png         512 × 512  (Next.js auto-favicon)");
