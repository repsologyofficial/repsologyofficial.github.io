// Writes .pages.yml (the Pages CMS editor) from src/data/categories.json, so the category list stays in sync.
import fs from 'node:fs';
const cats = JSON.parse(fs.readFileSync('src/data/categories.json', 'utf8'));
const opts = (lang) => cats.map((c) => `          - { value: ${JSON.stringify(c.slug)}, label: ${JSON.stringify(c.parent ? `${cats.find((p) => p.slug === c.parent)?.[lang] ?? c.parent} / ${c[lang]}` : c[lang])} }`).join('\n');
const posts = (name, label, folder, lang, L) => `  - name: ${name}
    label: ${JSON.stringify(label)}
    type: collection
    path: src/content/posts/${folder}
    filename: "{fields.slug}.md"
    view:
      fields: [title, date, category]
      default: { sort: date, order: desc }
    fields:
      - { name: title, label: ${JSON.stringify(L.title)}, type: string, required: true }
      - { name: slug, label: ${JSON.stringify(L.slug)}, type: string, required: true, description: ${JSON.stringify(L.slugHelp)} }
      - { name: description, label: ${JSON.stringify(L.desc)}, type: text, description: ${JSON.stringify(L.descHelp)} }
      - { name: date, label: ${JSON.stringify(L.date)}, type: date, required: true }
      - name: category
        label: ${JSON.stringify(L.cat)}
        type: select
        required: true
        options:
          values:
${opts(lang)}
      - name: also
        label: ${JSON.stringify(L.also)}
        type: select
        options:
          multiple: true
          values:
${opts(lang)}
      - { name: tags, label: ${JSON.stringify(L.tags)}, type: string, list: true }
      - { name: cover, label: ${JSON.stringify(L.cover)}, type: image }
      - { name: coverAlt, label: ${JSON.stringify(L.coverAlt)}, type: string }
      - { name: download, label: ${JSON.stringify(L.download)}, type: boolean, description: ${JSON.stringify(L.downloadHelp)} }
      - { name: file, label: ${JSON.stringify(L.file)}, type: file, description: ${JSON.stringify(L.fileHelp)} }
      - { name: featured, label: ${JSON.stringify(L.featured)}, type: boolean, description: ${JSON.stringify(L.featuredHelp)} }
      - { name: draft, label: ${JSON.stringify(L.draft)}, type: boolean, description: ${JSON.stringify(L.draftHelp)} }
      - { name: body, label: ${JSON.stringify(L.body)}, type: rich-text }`;
const topics = JSON.parse(fs.readFileSync('src/data/library.json', 'utf8'));
const library = `  - name: library
    label: "المكتبة (ملفات للتحميل)"
    type: collection
    path: src/content/library
    filename: "{fields.slug}.md"
    view:
      fields: [title, topic, date]
      default: { sort: date, order: desc }
    fields:
      - { name: title, label: "اسم الملف", type: string, required: true }
      - { name: slug, label: "الرابط", type: string, required: true, description: "حروف إنجليزي صغيرة وشرطات بس، مثلًا kam-ebook" }
      - { name: description, label: "وصف قصير", type: text, description: "سطرين بيقولوا الملف فيه إيه وهيفيد مين" }
      - { name: file, label: "الملف", type: file, required: true, description: "PDF أو أي ملف" }
      - { name: cover, label: "صورة الغلاف (اختياري)", type: image, description: "لو مفيش، الموقع بيعمل غلاف أخضر عليه اسم الملف" }
      - name: topic
        label: "المسار"
        type: select
        required: true
        options:
          values:
${topics.map((t) => `            - { value: ${JSON.stringify(t.slug)}, label: ${JSON.stringify(t.ar)} }`).join('\n')}
      - name: fileLang
        label: "لغة الملف"
        type: select
        default: ar
        options:
          values:
            - { value: ar, label: "عربي" }
            - { value: en, label: "English" }
      - { name: date, label: "تاريخ النشر", type: date, required: true }
      - { name: draft, label: "مسودة", type: boolean, description: "لو متعلّم، الملف مش هيظهر على الموقع" }
      - { name: body, label: "تفاصيل الملف (اختياري)", type: rich-text }`;
const AR = { slug: 'رابط المقال', slugHelp: 'حروف إنجليزي صغيرة وشرطات بس، مثلًا averroes-pharma-story. ميتغيّرش بعد النشر.', title: 'العنوان', desc: 'الملخص', descHelp: 'سطرين يظهروا تحت العنوان وفي جوجل', date: 'تاريخ النشر', cat: 'القسم', also: 'أقسام إضافية', tags: 'الوسوم', cover: 'صورة الغلاف', coverAlt: 'وصف الصورة', download: 'زرار تحميل', downloadHelp: 'لو متعلّم، هيظهر زرار تحميل في صفحة المقال. من غير ملف مرفق، الزرار بيحمّل المقال نفسه PDF.', file: 'ملف مرفق للتحميل (اختياري)', fileHelp: 'زي تقرير PDF. لو رفعته، زرار التحميل هيحمّل الملف ده بدل PDF المقال.', featured: 'مقال رئيسي', featuredHelp: 'يظهر في أول الصفحة الرئيسية', draft: 'مسودة', draftHelp: 'لو متعلّم، المقال مش هيظهر على الموقع', body: 'المقال' };
const EN = { slug: 'Link', slugHelp: 'Use the same link as the Arabic article to connect the two versions. Lowercase letters and dashes only.', title: 'Title', desc: 'Summary', descHelp: 'Two lines shown under the title and on Google', date: 'Publish date', cat: 'Section', also: 'Also in sections', tags: 'Tags', cover: 'Cover image', coverAlt: 'Image description', download: 'Download button', downloadHelp: 'Ticked = a download button shows on the article. With no file attached, it downloads the article itself as a PDF.', file: 'File to download (optional)', fileHelp: 'For example a PDF report. If attached, the button downloads this file instead of the article PDF.', featured: 'Lead story', featuredHelp: 'Shown first on the home page', draft: 'Draft', draftHelp: 'Ticked = hidden from the site', body: 'Article' };
const yml = `# Pages CMS editor — https://app.pagescms.org
# Generated by scripts/cms-config.mjs. Edit categories in src/data/categories.json, then run: node scripts/cms-config.mjs
media:
  input: public/media
  output: /media

content:
${posts('articles-ar', 'المقالات (عربي)', 'ar', 'ar', AR)}

${posts('articles-en', 'Articles (English)', 'en', 'en', EN)}

${library}

  - name: jobs
    label: "الوظائف"
    type: collection
    path: src/content/jobs
    view:
      fields: [title, date, open]
      default: { sort: date, order: desc }
    fields:
      - { name: title, label: "المسمى الوظيفي", type: string, required: true }
      - { name: company, label: "الشركة", type: string }
      - { name: location, label: "المكان", type: string }
      - { name: type, label: "نوع الوظيفة", type: string, description: "مثلًا: دوام كامل" }
      - { name: date, label: "تاريخ النشر", type: date, required: true }
      - { name: apply, label: "طريقة التقديم", type: string, description: "إيميل أو لينك فورم" }
      - { name: open, label: "التقديم متاح", type: boolean, default: true }
      - { name: body, label: "تفاصيل الوظيفة", type: rich-text }
`;
fs.writeFileSync('.pages.yml', yml);
console.log('.pages.yml written');
