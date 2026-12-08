import rss from '@astrojs/rss';
import { postsFor, postUrl, langOf } from '../../lib/content';
import { site } from '../../i18n';
import { perLang } from '../../lib/routes';

// /rss.xml (Arabic) and /en/rss.xml (English posts only)
export const getStaticPaths = perLang;

export async function GET(context) {
  const { lang } = context.props;
  const posts = (await postsFor(lang)).filter((p) => langOf(p) === lang).slice(0, 30);
  return rss({
    title: site.name[lang],
    description: site.tagline[lang],
    site: context.site,
    items: posts.map((p) => ({ title: p.data.title, description: p.data.description, pubDate: p.data.date, link: postUrl(p) })),
    customData: `<language>${lang}</language>`,
  });
}
