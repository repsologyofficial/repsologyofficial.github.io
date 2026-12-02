import rss from '@astrojs/rss';
import { postsFor, postUrl, langOf } from '../lib/content';
import { site } from '../i18n';
export async function GET(context) {
  const posts = (await postsFor('ar')).slice(0, 30);
  return rss({
    title: site.name.ar, description: site.tagline.ar, site: context.site,
    items: posts.map((p) => ({ title: p.data.title, description: p.data.description, pubDate: p.data.date, link: postUrl(p) })),
    customData: '<language>ar</language>',
  });
}
