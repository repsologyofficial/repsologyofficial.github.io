import { getCollection, type CollectionEntry } from 'astro:content';
import categories from '../data/categories.json';
import type { Lang } from '../i18n';

export type Post = CollectionEntry<'posts'>;
export type Category = { slug: string; ar: string; en: string; parent?: string; nav?: number };

export const cats = categories as Category[];

// Check the category tree once: every parent must exist, and no category may be its own ancestor.
for (const c of cats) {
  const seen = new Set<string>([c.slug]);
  let p = c.parent;
  while (p) {
    if (!cats.some((x) => x.slug === p)) throw new Error(`categories.json: "${c.slug}" has unknown parent "${p}"`);
    if (seen.has(p)) throw new Error(`categories.json: circular parent chain at "${c.slug}"`);
    seen.add(p);
    p = cats.find((x) => x.slug === p)?.parent;
  }
}

export const slugOf = (p: Post) => p.id.split('/').pop()!;
export const langOf = (p: Post): Lang => (p.id.startsWith('en/') ? 'en' : 'ar');

// A build calls allPosts() from almost every page; load and sort once.
// The dev server skips the cache so edits show up right away.
let cached: Promise<Post[]> | undefined;
/** Published posts, newest first. */
export function allPosts(): Promise<Post[]> {
  const load = async () => {
    const list = await getCollection('posts', (p) => !p.data.draft);
    return list.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  };
  if (!import.meta.env.PROD) return load();
  return (cached ??= load());
}

/**
 * Posts shown on a language's lists. English lists show English posts,
 * plus Arabic posts that have no English version yet (marked as Arabic).
 */
export async function postsFor(lang: Lang) {
  const list = await allPosts();
  if (lang === 'ar') return list.filter((p) => langOf(p) === 'ar');
  const en = new Set(list.filter((p) => langOf(p) === 'en').map(slugOf));
  return list.filter((p) => langOf(p) === 'en' || !en.has(slugOf(p)));
}

/** Link to a post. Arabic posts keep their old WordPress path at the root. */
export const postUrl = (p: Post) => (langOf(p) === 'en' ? `/en/${slugOf(p)}/` : `/${slugOf(p)}/`);

export const catName = (slug: string, lang: Lang) => {
  const c = cats.find((c) => c.slug === slug);
  return c ? c[lang] : slug;
};

/** A category plus all of its sub-categories, at any depth (the tree is checked for loops above) */
export const familyOf = (slug: string, seen = new Set<string>()): string[] => {
  if (seen.has(slug)) return [];
  seen.add(slug);
  return [slug, ...cats.filter((c) => c.parent === slug).flatMap((c) => familyOf(c.slug, seen))];
};

export const inCategory = (posts: Post[], slug: string) => {
  const fam = new Set(familyOf(slug));
  return posts.filter((p) => fam.has(p.data.category) || p.data.also.some((c) => fam.has(c)));
};

export const navCats = () => cats.filter((c) => c.nav).sort((a, b) => a.nav! - b.nav!);

export const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
