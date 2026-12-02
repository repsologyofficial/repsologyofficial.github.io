import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Old WordPress URLs that no longer exist on the new site.
// Article, category, tag and job URLs keep their old paths, so they need no redirect.
const oldPages = {
  '/speakup/': '/contact/',
  '/login/': '/',
  '/my-account/': '/',
  '/subscribe/': '/',
  '/coming-soon/': '/',
  '/companies/': '/category/companies/',
  '/wp-admin/': '/',
  '/feed/': '/rss.xml',
};

export default defineConfig({
  site: 'https://repsology.org',
  trailingSlash: 'always',
  build: { format: 'directory' },
  redirects: oldPages,
  integrations: [
    sitemap({
      filter: (page) => !Object.keys(oldPages).some((p) => page.endsWith(p)),
    }),
  ],
});
