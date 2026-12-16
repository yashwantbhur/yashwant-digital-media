// Generates public/og.png (1200x630 share preview) from an SVG.
// Run: npm run og   — re-run after changing the logo, colours or tagline.
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../public/og.png', import.meta.url));
const accent = '#c6f432';
const ink = '#0b0b0c';

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="g" cx="80%" cy="0%" r="70%">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.28"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M60 0H0V60" fill="none" stroke="#ffffff" stroke-opacity="0.05"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="${ink}"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect width="1200" height="630" fill="url(#g)"/>

  <g transform="translate(80 80)">
    <rect width="64" height="64" rx="18" fill="${accent}"/>
    <path d="M18 18l14 16 14-16M32 34v14" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="88" y="43" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="700" fill="#f4f4f1">Yashwant <tspan font-weight="400" fill="#9a9aa1">Digital Media</tspan></text>
  </g>

  <text font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="76" letter-spacing="-2" fill="#f4f4f1">
    <tspan x="80" y="330">We build digital that</tspan>
    <tspan x="80" y="420"><tspan fill="${accent}">grows</tspan> your business.</tspan>
  </text>

  <text x="80" y="540" font-family="Segoe UI, Arial, sans-serif" font-size="28" fill="#9a9aa1">Websites  ·  Meta &amp; Google Ads  ·  SEO  ·  AI Automation</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(out);
console.log('Wrote', out);
