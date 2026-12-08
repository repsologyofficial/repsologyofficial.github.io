import type { Lang } from '../i18n';

/**
 * Every page exists in Arabic (at the root) and English (under /en/).
 * Route files live in src/pages/[...lang]/ and use these helpers, so each page is written once.
 */
export const LANGS: Lang[] = ['ar', 'en'];
export const langParam = (lang: Lang) => (lang === 'ar' ? undefined : 'en');
export const langOfParam = (p: string | undefined): Lang => (p === 'en' ? 'en' : 'ar');

/** getStaticPaths for a page that has one version per language */
export const perLang = () => LANGS.map((lang) => ({ params: { lang: langParam(lang) }, props: { lang } }));

export type PageInfo = { number: number; total: number };

/** Split a list into pages. Page 1 has no extra path; later pages use page/N, like the old WordPress site. */
export function paginate<T>(items: T[], size: number) {
  const total = Math.max(1, Math.ceil(items.length / size));
  return Array.from({ length: total }, (_, i) => ({
    param: i === 0 ? undefined : `page/${i + 1}`,
    items: items.slice(i * size, (i + 1) * size),
    page: { number: i + 1, total } as PageInfo,
  }));
}

/** Link to page n of a list whose first page is at `base` (base ends with /) */
export const pageHref = (base: string, n: number) => (n <= 1 ? base : `${base}page/${n}/`);

export const PAGE_SIZE = { articles: 12, library: 24, jobs: 20 };
