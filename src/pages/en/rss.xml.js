import rss from '@astrojs/rss';
import { postsFor, postUrl, langOf } from '../../lib/content';
import { site } from '../../i18n';
export async function GET(context) {
  const posts = (await postsFor('en')).filter((p) => langOf(p) === 'en').slice(0, 30);
  return rss({
    title: site.name.en, description: site.tagline.en, site: context.site,
    items: posts.map((p) => ({ title: p.data.title, description: p.data.description, pubDate: p.data.date, link: postUrl(p) })),
    customData: '<language>en</language>',
  });
}
