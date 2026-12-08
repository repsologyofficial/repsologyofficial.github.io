import fs from 'node:fs';
import { publicFile } from './files';
import { getCollection, type CollectionEntry } from 'astro:content';
import topics from '../data/library.json';
import { url, type Lang } from '../i18n';

export type Item = CollectionEntry<'library'>;
export type Topic = { slug: string; ar: string; en: string };
export const libTopics = topics as Topic[];

let cached: Promise<Item[]> | undefined;
const load = async () => {
  const list = await getCollection('library', (i) => !i.data.draft);
  return list.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
};
/** Published library files, newest first. Read once per production build (like allPosts). */
export function libraryItems() {
  if (!import.meta.env.PROD) return load();
  return (cached ??= load());
}

export const itemUrl = (lang: Lang, i: Item) => url(lang, `/library/${i.id}/`);
export const topicUrl = (lang: Lang, slug: string) => url(lang, `/library/topic/${slug}/`);
export const topicName = (slug: string, lang: Lang) => libTopics.find((t) => t.slug === slug)?.[lang] ?? slug;

/** File type and size, read from public/ at build time (size is skipped for outside links and unsafe paths) */
export function fileInfo(file: string) {
  const ext = (file.split('?')[0].split('.').pop() || '').toUpperCase();
  let size = '';
  const local = file.startsWith('/') ? publicFile(file) : null;
  if (local) {
    try {
      const bytes = fs.statSync(local).size;
      size = bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`;
    } catch {}
  }
  return { ext, size };
}
