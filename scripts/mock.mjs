// Temporary sample content for design previews. Replaced by scripts/migrate.mjs.
import fs from 'node:fs';
import sharp from 'sharp';
const cats = [
  { slug: 'companies', ar: 'الشركات', en: 'Companies', nav: 1 },
  { slug: 'pharma', ar: 'شركات الأدوية', en: 'Pharma companies', parent: 'companies' },
  { slug: 'supplements', ar: 'شركات المكملات الغذائية', en: 'Supplement companies', parent: 'companies' },
  { slug: 'institutions', ar: 'المؤسسات', en: 'Institutions', nav: 2 },
  { slug: 'development', ar: 'التطوير', en: 'Development', nav: 3 },
  { slug: 'leaders', ar: 'روّاد الصناعة', en: 'Industry leaders', nav: 4 },
  { slug: 'forum', ar: 'المنتدى', en: 'Forum', nav: 5 },
  { slug: 'events', ar: 'أحداث ومبادرات', en: 'Events & initiatives', parent: 'forum' },
  { slug: 'market', ar: 'دراسات السوق', en: 'Market studies', nav: 6 },
];
fs.writeFileSync('src/data/categories.json', JSON.stringify(cats, null, 2));
fs.writeFileSync('src/data/tags.json', '[]');
fs.writeFileSync('src/data/home.json', JSON.stringify({ sections: [
  { category: 'leaders', layout: 'cards', count: 4 },
  { category: 'companies', layout: 'cards', count: 6 },
  { category: 'forum', layout: 'list', count: 6 },
] }, null, 2));
const posts = [
  ['news-1036', 'ما وراء الجمال: قصة بناء الإرث في تجربة Beauty & Beyond', 'supplements', '2026-04-13'],
  ['news-1', 'Glaspy Pharma: لأن اختيار المنتج ليس "قرارًا تسويقيًا"... بل "استجابة طبية"', 'pharma', '2025-06-29'],
  ['news-2', 'شراكة استراتيجية من أجل النمو: قصة Glasby Pharma و Growtwopro', 'pharma', '2025-05-07'],
  ['news-3', 'لماذا نشارك في مؤتمر EPSF؟ Repsology × Growtwopro', 'events', '2025-05-07'],
  ['news-4', 'قصة نقاش مهني حول فن الـ Forecasting بإطلاق منتج دوائي جديد', 'forum', '2025-04-24'],
  ['news-5', 'ديون تصل لـ مليارات الجنيهات علي المتحدة للصيادلة: من المسؤول؟', 'market', '2025-04-09'],
  ['news-6', 'رحلة بناء Aspire Pharma: كيف تُبنى شركة مستحضرات طبية من الصفر', 'leaders', '2025-04-02'],
  ['news-7', '"عنيك في عنينا": كيف تحولت مبادرة CSR إلى حملة وطنية', 'events', '2025-03-30'],
  ['news-8', 'Brave Pharma: نموذج مختلف لدخول سوق الدواء المصري', 'leaders', '2025-03-30'],
  ['news-9', 'كيف بَنَت "Averroes Pharma" نموذجًا حيًا لتطوير الفرق', 'leaders', '2025-03-30'],
  ['news-10', 'لماذا تفشل الشركات الجديدة في الحفاظ على موظفيها؟', 'development', '2025-03-30'],
  ['news-11', 'في أولى نسخه، جمَع PEC أكثر من 50 من قادة القطاع الدوائي', 'forum', '2025-03-30'],
  ['news-12', 'HAPPE 2024 | بداية فصل جديد في مسيرة الدعاية الطبية في مصر', 'events', '2025-03-30'],
  ['news-13', 'قطاع الأدوية في الدول العربية: مقارنة إحصائية (2024)', 'market', '2025-03-30'],
  ['news-14', 'أوراجانكس فارما: قصة بناء مصنع مصري متخصص في المكملات الغذائية', 'leaders', '2025-03-29'],
];
const tones = ['#3d6b5e', '#7b8f6a', '#5a6f8c', '#8c6a5a', '#4f7f7a', '#6b5a7f'];
const para = 'البداية: عندما يتحوّل الفضول إلى مشروع حياة لم يكن الدكتور يسعى لأن يكون رجل أعمال، ولم تكن صناعة المكملات الغذائية جزءًا من خطته. لكن سنوات العمل في الميدان كشفت له فجوة واضحة في السوق، وفتحت أمامه طريقًا مختلفًا.';
for (const [i, [slug, title, cat, date]] of posts.entries()) {
  const img = `public/media/mock-${i}.webp`;
  await sharp({ create: { width: 1200, height: 750, channels: 3, background: tones[i % tones.length] } }).webp().toFile(img);
  fs.writeFileSync(`src/content/posts/ar/${slug}.md`, `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(para.slice(0, 150) + '…')}\ndate: ${date}\ncategory: ${cat}\ntags: ["شركات الأدوية", "قصص النجاح"]\ncover: /media/mock-${i}.webp\n---\n\n${para}\n\n## كيف بدأت القصة\n\n${para} ${para}\n\n> الفريق هو الأصل الحقيقي لأي شركة دواء ناجحة.\n\n${para}\n\n- نقطة أولى عن الشركة\n- نقطة ثانية عن السوق\n\n${para}\n`);
}
fs.writeFileSync('src/content/jobs/glasby-pharma-mr-dm.md', `---\ntitle: "مطلوب مندوبين ومديري مناطق لشركة Glasby Pharma"\ncompany: Glasby Pharma\nlocation: القاهرة\ndate: 2025-06-01\napply: info@repsology.org\n---\n\nتفاصيل الوظيفة.\n`);
fs.writeFileSync('src/content/pages/ar/privacy-policy.md', `---\ntitle: سياسة الخصوصية\n---\n\nنص مؤقت.\n`);
const logo = (fill) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="60"><path d="M8 6 52 30 8 54Z" fill="#00a884"/><text x="64" y="42" font-family="sans-serif" font-size="34" font-weight="700" fill="${fill}">Repsology</text></svg>`);
await sharp(logo('#0f2a23')).png().toFile('public/media/logo.png');
await sharp(logo('#ffffff')).png().toFile('public/media/logo-light.png');
console.log('mock ready');
