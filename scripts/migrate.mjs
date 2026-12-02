// Converts the WordPress export (repsology-export.json) into the new site's content files.
// Usage: node scripts/migrate.mjs path/to/repsology-export.json
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const exp = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const OUT = process.cwd();
const media = path.join(OUT, 'public/media');

// ---------- helpers
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', laquo: '«', raquo: '»', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
const decode = (s = '') => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&([a-z]+);/gi, (m, n) => entities[n.toLowerCase()] ?? m);
const strip = (h = '') => decode(h.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const yaml = (v) => JSON.stringify(v);
const clip = (s, n = 170) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)).replace(/[،,.:؛\s]+$/, '') + '…');

// ---------- images: write every exported image as .webp with a clean, unique name
const imageMap = {};
const usedNames = new Set();
for (const [src, dataUrl] of Object.entries(exp.images || {})) {
  let base = decodeURIComponent(src.split('?')[0].split('/').pop()).replace(/\.[a-z0-9]+$/i, '')
    .toLowerCase().replace(/[^a-z0-9؀-ۿ]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'image';
  let name = base, i = 2;
  while (usedNames.has(name)) name = `${base}-${i++}`;
  usedNames.add(name);
  const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
  fs.writeFileSync(path.join(media, `${name}.webp`), buf);
  imageMap[src] = `/media/${name}.webp`;
}
const norm = (u) => { try { return decodeURI(new URL(u, 'https://repsology.org').href.split('?')[0]).toLowerCase(); } catch { return String(u); } };
const byNorm = Object.fromEntries(Object.entries(imageMap).map(([k, v]) => [norm(k), v]));
/** New path for an old image URL, or null when the image can't be kept (expired Facebook links, plugin icons). */
const img = (u) => {
  if (!u) return null;
  const hit = byNorm[norm(u)];
  if (hit) return hit;
  if (/fbcdn\.net/.test(u)) {
    const id = (u.match(/\/(\d+_\d+)_/) || [])[1];
    const local = id && Object.entries(imageMap).find(([k]) => k.includes(id));
    return local ? local[1] : null;
  }
  if (/\/wp-content\/plugins\//.test(u)) return null;
  return u;
};
const altOf = (node) => { const a = (node.getAttribute('alt') || '').replace(/[\[\]]/g, ''); return /^may be an image/i.test(a) ? '' : a; };

// ---------- categories
const en = {
  'أحداث ومبادرات': 'Events & initiatives', 'التطوير': 'Development', 'الشركات': 'Companies',
  'الشركات البيطرية': 'Veterinary companies', 'الصيدليات والمراكز الطبية': 'Pharmacies & medical centres',
  'المؤسسات': 'Institutions', 'المستشفيات والعيادات': 'Hospitals & clinics', 'المنتدي': 'Forum', 'المنتدى': 'Forum',
  'تطوير الأعمال': 'Business development', 'تطوير الأفراد': 'People development', 'دراسات السوق': 'Market studies',
  'روّاد الصناعة': 'Industry leaders', 'شركات الأجهزة الطبية': 'Medical device companies', 'شركات الأدوية': 'Pharma companies',
  'شركات المستحضرات الطبية': 'Medical products companies', 'شركات المكملات الغذائية': 'Supplement companies',
  'قصص الأعمال': 'Business stories', 'هيئة الدواء المصرية': 'Egyptian Drug Authority',
  'هيئة سلامة الغذاء': 'National Food Safety Authority', 'وزارة الصحة': 'Ministry of Health',
};
const fixAr = { 'المنتدي': 'المنتدى' };
const byId = Object.fromEntries(exp.categories.map((c) => [c.id, c]));
const cslug = (c) => decodeURIComponent(c.slug);
const categories = exp.categories.map((c) => {
  const name = decode(c.name);
  const out = { slug: cslug(c), ar: fixAr[name] || name, en: en[name] || name };
  if (c.parent && byId[c.parent]) out.parent = cslug(byId[c.parent]);
  return out;
});

// ---------- posts
const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced', emDelimiter: '*' });
td.use(gfm);
td.keep(['iframe', 'video', 'audio']);
td.remove(['script', 'style', 'noscript']);
td.addRule('figure', {
  filter: 'figure',
  replacement: (content, node) => {
    const im = node.querySelector && node.querySelector('img');
    const cap = node.querySelector && node.querySelector('figcaption');
    if (!im) return `\n\n${content}\n\n`;
    const src = img(im.getAttribute('src'));
    if (!src) return '';
    return `\n\n![${altOf(im)}](${src})${cap ? `\n*${cap.textContent.trim()}*` : ''}\n\n`;
  },
});
td.addRule('img', {
  filter: 'img',
  replacement: (_, node) => { const src = img(node.getAttribute('src')); return src ? `![${altOf(node)}](${src})` : ''; },
});
const toMd = (html) => td.turndown(
  html
    .replace(/\[\/?[a-z_]+[^\]]*\]/gi, '') // leftover shortcodes
    .replace(/https?:\/\/(www\.)?repsology\.org(?=\/)/g, '')
    .replace(/<li([^>]*)>\s*<p[^>]*>([\s\S]*?)<\/p>\s*<\/li>/gi, '<li$1>$2</li>') // tight lists
    .replace(/<p[^>]*>\s*(&nbsp;|\u00a0)?\s*<\/p>/gi, '') // empty paragraphs
    .replace(/<\/(strong|b)>(\s*)<\1[^>]*>/gi, '$2') // merge back-to-back bold runs
)
  .replace(/^(\s*)([-*]|\d+\.)\s{2,}/gm, '$1$2 ')
  .replace(/\n[ \t]+\n/g, '\n\n')
  .replace(/(\n(?:- |\d+\. )[^\n]*)\n\n(?=(?:- |\d+\. ))/g, '$1\n')
  .replace(/(\n(?:- |\d+\. )[^\n]*)\n\n(?=(?:- |\d+\. ))/g, '$1\n')
  // old Download Manager box (needed a login that no longer exists)
  .replace(/!\[Icon\]\([^)]*\)\s*\n+### \[([^\]]+)\]\(\/download\/[^)]+\)\s*\n+[^\n]*file\(s\)[^\n]*\n+\[Click here to Login to DOWNLOAD!\]\([^)]*\)/g,
    '**$1**\n\nالتقرير الكامل متاح عند الطلب. [تواصل معنا](/contact/) وسنرسله لك.')
  // YouTube embeds: no autoplay
  .replace(/(youtube\.com\/embed\/[\w-]+)\?autoplay=1(&amp;mute=1|&mute=1)?/g, '$1')
  .replace(/\n{3,}/g, '\n\n').trim();

const tagName = Object.fromEntries(exp.tags.map((t) => [t.id, decode(t.name)]));
const mediaById = Object.fromEntries(exp.media.map((m) => [m.id, m]));
const usedCats = new Map();
const report = [];
fs.mkdirSync(path.join(OUT, 'src/content/posts/ar'), { recursive: true });
for (const p of exp.posts) {
  const slug = decodeURIComponent(p.slug);
  const pc = p.categories.map((id) => byId[id]).filter(Boolean);
  const cat = pc.find((c) => c.parent) || pc[0];
  const also = pc.filter((c) => c !== cat).map(cslug);
  const m = mediaById[p.featured_media];
  const coverSrc = m && (((m.media_details || {}).sizes || {}).large || ((m.media_details || {}).sizes || {}).full || {}).source_url || m?.source_url;
  const cover = coverSrc ? img(coverSrc) : undefined;
  const desc = clip(strip(p.excerpt.rendered).replace(/\[…\]|\[\.\.\.\]|…$/g, '').trim());
  const fm = [
    '---',
    `title: ${yaml(strip(p.title.rendered))}`,
    `slug: ${yaml(slug)}`,
    `description: ${yaml(desc)}`,
    `date: ${p.date}`,
    `updated: ${p.modified}`,
    `category: ${yaml(cat ? cslug(cat) : 'uncategorized')}`,
    also.length ? `also: ${yaml(also)}` : null,
    `tags: ${yaml(p.tags.map((t) => tagName[t]).filter(Boolean))}`,
    cover ? `cover: ${yaml(cover)}` : null,
    cover ? `coverAlt: ${yaml(strip(m.alt_text || ''))}` : null,
    '---', '',
  ].filter((l) => l !== null).join('\n');
  fs.writeFileSync(path.join(OUT, 'src/content/posts/ar', `${slug}.md`), fm + toMd(p.content.rendered) + '\n');
  if (cat) usedCats.set(cslug(cat), (usedCats.get(cslug(cat)) || 0) + 1);
  report.push(`${slug}\t${cat ? cslug(cat) : '-'}\t${cover ? 'cover' : 'NO COVER'}`);
}

// ---------- tags
fs.writeFileSync(path.join(OUT, 'src/data/tags.json'), JSON.stringify(exp.tags.map((t) => ({ name: decode(t.name), slug: decodeURIComponent(t.slug) })), null, 2));

// ---------- jobs
fs.mkdirSync(path.join(OUT, 'src/content/jobs'), { recursive: true });
const places = { alexandria: 'الإسكندرية', beheria: 'البحيرة', dakahlia: 'الدقهلية', cairo: 'القاهرة', qalubia: 'القليوبية', 'kafr-elshiekh': 'كفر الشيخ', giza: 'الجيزة', 'port-saied': 'بورسعيد', demiatte: 'دمياط' };
const companies = ['Glasby Pharma', 'Averroes Pharma', 'Brave Pharma', 'Zoser Pharma'];
const companyAr = { 'أفيروس': 'Averroes Pharma', 'برايف': 'Brave Pharma', 'زوسر': 'Zoser Pharma', 'جلاسبي': 'Glasby Pharma' };
for (const j of exp.jobs) {
  const title = strip(j.title.rendered);
  const text = strip(j.content.rendered);
  const company = companies.find((c) => title.includes(c) || text.includes(c)) || Object.entries(companyAr).find(([k]) => title.includes(k))?.[1] || '';
  const location = (j.class_list || []).filter((c) => c.startsWith('job-location-')).map((c) => places[c.slice(13)]).filter(Boolean).join('، ');
  const email = (text.match(/[\w.+-]+@[\w-]+\.[\w.]+/) || [''])[0];
  const ageDays = (Date.now() - new Date(j.date).valueOf()) / 864e5;
  const fm = ['---', `title: ${yaml(title)}`, `company: ${yaml(company)}`, `location: ${yaml(location)}`, `date: ${j.date}`, `apply: ${yaml(email)}`, `open: ${ageDays < 120}`, '---', ''].join('\n');
  fs.writeFileSync(path.join(OUT, 'src/content/jobs', `${decodeURIComponent(j.slug)}.md`), fm + toMd(j.content.rendered) + '\n');
}

// ---------- pages
const privacy = exp.pages.find((p) => p.slug === 'privacy-policy');
if (privacy) fs.writeFileSync(path.join(OUT, 'src/content/pages/ar/privacy-policy.md'), `---\ntitle: ${yaml(strip(privacy.title.rendered))}\n---\n\n${toMd(privacy.content.rendered)}\n`);

// New menu: the sub-sections of "قصص الأعمال" become main sections; events sit under the forum.
const navOrder = ['companies', 'healthcare-sector', 'development', 'pioneers', 'forum', 'market-studies'];
for (const c of categories) {
  if (navOrder.includes(c.slug)) c.nav = navOrder.indexOf(c.slug) + 1;
  if (c.slug === 'events') c.parent = 'forum';
}
fs.writeFileSync(path.join(OUT, 'src/data/categories.json'), JSON.stringify(categories, null, 2));
fs.writeFileSync(path.join(OUT, 'src/data/home.json'), JSON.stringify({ sections: [
  { category: 'pioneers', layout: 'cards', count: 4 },
  { category: 'companies', layout: 'cards', count: 4 },
  { category: 'forum', layout: 'list', count: 6 },
  { category: 'market-studies', layout: 'cards', count: 4 },
  { category: 'healthcare-sector', layout: 'cards', count: 4 },
  { category: 'development', layout: 'cards', count: 4 },
] }, null, 2));
console.log(report.join('\n'));
console.log('\ncategories with posts:', Object.fromEntries(usedCats));
console.log('images:', Object.keys(imageMap).length, 'jobs:', exp.jobs.length);
