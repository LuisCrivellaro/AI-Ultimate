// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Defina PUBLIC_SITE_URL no .env quando houver domínio (ex.: https://sinete.ia.br).
const site = process.env.PUBLIC_SITE_URL || 'https://sinete.ia.br';

export default defineConfig({
  site,
  trailingSlash: 'ignore',
  integrations: [
    sitemap({ filter: (page) => !page.includes('/apresentacao/') }),
  ],
  build: { format: 'directory' },
});
