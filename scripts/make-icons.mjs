// Generates the PNG icons (phone home screen, Android, Google results) from the logo mark.
// Run: npm run icons   — re-run after changing public/favicon.svg or the logo.
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const dir = (name) => fileURLToPath(new URL(`../public/${name}`, import.meta.url));
const accent = '#c6f432';
const ink = '#0b0b0c';

// The "Y" mark drawn on a 32-unit grid, same as favicon.svg.
const mark = `<path d="M9 9l7 8 7-8M16 17v7" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;

// rounded: corner radius on the 32 grid (0 = square, the phone rounds it itself).
// scale: how much of the icon the mark fills (maskable icons need a safe margin).
const icon = (rounded, scale = 1) => {
  const offset = (32 - 32 * scale) / 2;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">` +
      `<rect width="32" height="32" rx="${rounded}" fill="${accent}"/>` +
      `<g transform="translate(${offset} ${offset}) scale(${scale})">${mark}</g>` +
      `</svg>`,
  );
};

const jobs = [
  ['favicon-48.png', 48, icon(9)],
  ['apple-touch-icon.png', 180, icon(0)],
  ['icon-192.png', 192, icon(9)],
  ['icon-512.png', 512, icon(9)],
  ['icon-maskable-512.png', 512, icon(0, 0.7)],
];

for (const [name, size, svg] of jobs) {
  await sharp(svg, { density: 72 * (size / 32) }).resize(size, size).png().toFile(dir(name));
  console.log(`public/${name} (${size}x${size})`);
}
