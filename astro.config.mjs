// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages -projektisivu toimii polussa /<repo>/. deploy.yml asettaa SITE_URL- ja BASE_PATH-muuttujat
// actions/configure-pagesin tiedoista, joten oma domain toimii ilman koodimuutosta.
// Paikallisesti käytetään alla olevia oletuksia.
const site = process.env.SITE_URL || 'https://mkaivanto.github.io';
const base = process.env.BASE_PATH !== undefined ? process.env.BASE_PATH || '/' : '/reseptit';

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
