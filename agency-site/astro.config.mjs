// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const site = process.env.PUBLIC_SITE_URL || 'https://aretiv.com';

export default defineConfig({
  site,
  trailingSlash: 'never',
  integrations: [sitemap({ filter: (page) => !page.includes('/thanks') && !page.includes('/appointment-thanks') && !page.includes('/404') && !page.includes('/mock'), lastmod: new Date() })],
  vite: { plugins: [tailwindcss()] },
  build: { format: 'file' },
  prefetch: { prefetchAll: true },
});
