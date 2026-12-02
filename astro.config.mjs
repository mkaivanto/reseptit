// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages -projektisivu toimii polussa /<repo>/.
// Oman domainin käyttöönotto: aseta SITE_URL=https://oma.domain ja BASE_PATH=/
const site = process.env.SITE_URL ?? 'https://mkaivanto.github.io';
const base = process.env.BASE_PATH ?? '/reseptit';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  output: 'static',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
