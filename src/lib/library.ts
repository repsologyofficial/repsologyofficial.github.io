import fs from 'node:fs';
import path from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import topics from '../data/library.json';
import { url, type Lang } from '../i18n';

export type Item = CollectionEntry<'library'>;
export type Topic = { slug: string; ar: string; en: string };
export const libTopics = topics as Topic[];

/** Published library files, newest first */
export async function libraryItems() {
  const list = await getCollection('library', (i) => !i.data.draft);
  return list.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const itemUrl = (lang: Lang, i: Item) => url(lang, `/library/${i.id}/`);
export const topicUrl = (lang: Lang, slug: string) => url(lang, `/library/topic/${slug}/`);
export const topicName = (slug: string, lang: Lang) => libTopics.find((t) => t.slug === slug)?.[lang] ?? slug;

/** File type and size, read from public/ at build time (size is skipped for outside links) */
export function fileInfo(file: string) {
  const ext = (file.split('?')[0].split('.').pop() || '').toUpperCase();
  let size = '';
  if (file.startsWith('/')) {
    try {
      const bytes = fs.statSync(path.join(process.cwd(), 'public', decodeURI(file))).size;
      size = bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`;
    } catch {}
  }
  return { ext, size };
}
