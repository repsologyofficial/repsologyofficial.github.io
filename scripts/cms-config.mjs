// Writes .pages.yml (the Pages CMS editor).
// Sections, library topics and validation rules come from src/data/*.json, the same files the Astro
// content schema (src/content.config.ts) reads, so the editor and the build always accept the same content.
// Run after changing categories.json, library.json or rules.json:  node scripts/cms-config.mjs
import fs from 'node:fs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const cats = read('src/data/categories.json');
const topics = read('src/data/library.json');
const rules = read('src/data/rules.json');
const q = JSON.stringify;

const imageOpts = `{ extensions: [${rules.images.extensions.join(', ')}], maxsize: ${rules.images.maxMB}MB }`;
const docOpts = `{ extensions: [${rules.documents.extensions.join(', ')}], maxsize: ${rules.documents.maxMB}MB }`;
const catOptions = (lang) => cats.map((c) => `          - { value: ${q(c.slug)}, label: ${q(c.parent ? `${cats.find((p) => p.slug === c.parent)?.[lang] ?? c.parent} / ${c[lang]}` : c[lang])} }`).join('\n');
const slugField = (label, help, pattern, message) =>
  `      - { name: slug, label: ${q(label)}, type: string, required: true, description: ${q(help)}, pattern: { regex: ${q(pattern)}, message: ${q(message)} } }`;

const posts = (name, label, folder, lang, L) => `  - name: ${name}
    label: ${q(label)}
    type: collection
    path: src/content/posts/${folder}
    filename: "{fields.slug}.md"
    view:
      fields: [title, date, category]
      default: { sort: date, order: desc }
    fields:
      - { name: title, label: ${q(L.title)}, type: string, required: true, pattern: { regex: ${q(`^[\\s\\S]{1,${rules.titleMax}}$`)}, message: ${q(L.tooLong(rules.titleMax))} } }
${slugField(L.slug, L.slugHelp, rules.slugPattern, L.slugError)}
      - { name: description, label: ${q(L.desc)}, type: text, description: ${q(L.descHelp)}, pattern: { regex: ${q(`^[\\s\\S]{0,${rules.descriptionMax}}$`)}, message: ${q(L.tooLong(rules.descriptionMax))} } }
      - { name: date, label: ${q(L.date)}, type: date, required: true }
      - name: category
        label: ${q(L.cat)}
        type: select
        required: true
        options:
          values:
${catOptions(lang)}
      - name: also
        label: ${q(L.also)}
        type: select
        options:
          multiple: true
          values:
${catOptions(lang)}
      - { name: tags, label: ${q(L.tags)}, type: string, list: true }
      - { name: cover, label: ${q(L.cover)}, type: image, options: ${imageOpts} }
      - { name: coverAlt, label: ${q(L.coverAlt)}, type: string, pattern: { regex: ${q(`^[\\s\\S]{0,${rules.altMax}}$`)}, message: ${q(L.tooLong(rules.altMax))} } }
      - { name: download, label: ${q(L.download)}, type: boolean, description: ${q(L.downloadHelp)} }
      - { name: file, label: ${q(L.file)}, type: file, description: ${q(L.fileHelp)}, options: ${docOpts} }
      - { name: featured, label: ${q(L.featured)}, type: boolean, description: ${q(L.featuredHelp)} }
      - { name: draft, label: ${q(L.draft)}, type: boolean, description: ${q(L.draftHelp)} }
      - { name: body, label: ${q(L.body)}, type: rich-text }`;

const library = `  - name: library
    label: "المكتبة (ملفات للتحميل)"
    type: collection
    path: src/content/library
    filename: "{fields.slug}.md"
    view:
      fields: [title, topic, date]
      default: { sort: date, order: desc }
    fields:
      - { name: title, label: "اسم الملف", type: string, required: true, pattern: { regex: ${q(`^[\\s\\S]{1,${rules.titleMax}}$`)}, message: ${q(`بحد أقصى ${rules.titleMax} حرف`)} } }
${slugField('الرابط', 'حروف إنجليزي صغيرة وأرقام وشرطات، وفيه حرف واحد على الأقل. مثلًا kam-ebook', rules.librarySlugPattern, 'استخدم حروف إنجليزي صغيرة وأرقام وشرطات، ولازم يكون فيه حرف')}
      - { name: description, label: "وصف قصير", type: text, description: "سطرين بيقولوا الملف فيه إيه وهيفيد مين", pattern: { regex: ${q(`^[\\s\\S]{0,${rules.descriptionMax}}$`)}, message: ${q(`بحد أقصى ${rules.descriptionMax} حرف`)} } }
      - { name: file, label: "الملف", type: file, required: true, description: ${q(`${rules.documents.extensions.join(' أو ')}، بحد أقصى ${rules.documents.maxMB} ميجا`)}, options: ${docOpts} }
      - { name: cover, label: "صورة الغلاف (اختياري)", type: image, description: "لو مفيش، الموقع بيعمل غلاف أخضر عليه اسم الملف", options: ${imageOpts} }
      - name: topic
        label: "المسار"
        type: select
        required: true
        options:
          values:
${topics.map((t) => `            - { value: ${q(t.slug)}, label: ${q(t.ar)} }`).join('\n')}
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

const AR = {
  slug: 'رابط المقال', slugHelp: 'حروف إنجليزي صغيرة وأرقام وشرطات بس، مثلًا averroes-pharma-story. ميتغيّرش بعد النشر.',
  slugError: 'استخدم حروف إنجليزي صغيرة وأرقام وشرطات بس', tooLong: (n) => `بحد أقصى ${n} حرف`,
  title: 'العنوان', desc: 'الملخص', descHelp: 'سطرين يظهروا تحت العنوان وفي جوجل', date: 'تاريخ النشر', cat: 'القسم', also: 'أقسام إضافية',
  tags: 'الوسوم', cover: 'صورة الغلاف', coverAlt: 'وصف الصورة',
  download: 'زرار تحميل', downloadHelp: 'لو متعلّم، هيظهر زرار تحميل في صفحة المقال. من غير ملف مرفق، الزرار بيحمّل المقال نفسه PDF.',
  file: 'ملف مرفق للتحميل (اختياري)', fileHelp: 'زي تقرير PDF. لو رفعته، زرار التحميل هيحمّل الملف ده بدل PDF المقال.',
  featured: 'مقال رئيسي', featuredHelp: 'يظهر في أول الصفحة الرئيسية', draft: 'مسودة', draftHelp: 'لو متعلّم، المقال مش هيظهر على الموقع', body: 'المقال',
};
const EN = {
  slug: 'Link', slugHelp: 'Use the same link as the Arabic article to connect the two versions. Lowercase letters, numbers and dashes only.',
  slugError: 'Use lowercase letters, numbers and dashes only', tooLong: (n) => `${n} characters at most`,
  title: 'Title', desc: 'Summary', descHelp: 'Two lines shown under the title and on Google', date: 'Publish date', cat: 'Section', also: 'Also in sections',
  tags: 'Tags', cover: 'Cover image', coverAlt: 'Image description',
  download: 'Download button', downloadHelp: 'Ticked = a download button shows on the article. With no file attached, it downloads the article itself as a PDF.',
  file: 'File to download (optional)', fileHelp: 'For example a PDF report. If attached, the button downloads this file instead of the article PDF.',
  featured: 'Lead story', featuredHelp: 'Shown first on the home page', draft: 'Draft', draftHelp: 'Ticked = hidden from the site', body: 'Article',
};

const yml = `# Pages CMS editor — https://app.pagescms.org
# Generated by scripts/cms-config.mjs from src/data/*.json. Don't edit by hand: change those files, then run
#   node scripts/cms-config.mjs
media:
  input: public/media
  output: /media
  extensions: [${[...rules.images.extensions, ...rules.documents.extensions].join(', ')}]
  maxsize: ${rules.documents.maxMB}MB
  rename: safe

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
      - { name: title, label: "المسمى الوظيفي", type: string, required: true, pattern: { regex: ${q(`^[\\s\\S]{1,${rules.titleMax}}$`)}, message: ${q(`بحد أقصى ${rules.titleMax} حرف`)} } }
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
