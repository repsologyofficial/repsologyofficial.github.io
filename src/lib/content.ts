import { getCollection, type CollectionEntry } from 'astro:content';
import categories from '../data/categories.json';
import type { Lang } from '../i18n';

export type Post = CollectionEntry<'posts'>;
export type Category = { slug: string; ar: string; en: string; parent?: string; nav?: number };

export const cats = categories as Category[];

export const slugOf = (p: Post) => p.id.split('/').pop()!;
export const langOf = (p: Post): Lang => (p.id.startsWith('en/') ? 'en' : 'ar');

/** Published posts, newest first. */
export async function allPosts() {
  const list = await getCollection('posts', (p) => !p.data.draft);
  return list.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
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

/** A category plus all of its sub-categories */
export const familyOf = (slug: string): string[] => [slug, ...cats.filter((c) => c.parent === slug).flatMap((c) => familyOf(c.slug))];

export const inCategory = (posts: Post[], slug: string) => {
  const fam = familyOf(slug);
  return posts.filter((p) => [p.data.category, ...p.data.also].some((c) => fam.includes(c)));
};

export const navCats = () => cats.filter((c) => c.nav).sort((a, b) => a.nav! - b.nav!);

export const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
