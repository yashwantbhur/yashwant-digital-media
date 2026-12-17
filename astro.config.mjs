// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// TODO: replace with the real domain once it is connected (see TODO.md).
// It is used for canonical links, the sitemap and share previews.
const SITE = 'https://yashwantdigitalmedia.com';

export default defineConfig({
  site: SITE,
  trailingSlash: 'never',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404') && !page.includes('/thank-you'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    // Keep every script as its own file so the strict CSP (script-src 'self') allows it.
    build: { assetsInlineLimit: 0 },
  },
});
