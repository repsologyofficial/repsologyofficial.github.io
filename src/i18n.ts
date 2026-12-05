export type Lang = 'ar' | 'en';

export const site = {
  name: { ar: 'ريبسولوجي', en: 'Repsology' },
  tagline: {
    ar: 'منصة إعلامية للرعاية الصحية تبرز قصص المجال والعاملين به',
    en: 'A healthcare media platform telling the stories of the industry and the people who work in it',
  },
  email: 'info@repsology.org',
  social: {
    facebook: 'https://www.facebook.com/repsology',
    linkedin: 'https://www.linkedin.com/company/repsologyofficial',
    instagram: 'https://www.instagram.com/repsology',
    youtube: 'https://www.youtube.com/@growtwopro',
  },
  family: {
    growtwopro: 'https://growtwopro.com',
    happe: 'https://www.facebook.com/GlobalHAPPE',
  },
  // Google Analytics 4 — the same property the old WordPress site used, so visitor stats continue.
  gaId: 'G-R8YG923YX8',
  // Free form inbox from web3forms.com. Leave empty and the forms open an email instead.
  formKey: '',
};

export const ui = {
  ar: {
    home: 'الرئيسية',
    articles: 'كل المقالات',
    jobs: 'وظائف',
    library: 'المكتبة',
    libraryIntro: 'كتب إلكترونية وتقارير وأدلة عملية للعاملين في قطاع الأدوية، متاحة للتحميل مجانًا.',
    libraryEmpty: 'نجهّز الملفات الآن، وستجدها هنا فور نشرها.',
    fromLibrary: 'من المكتبة',
    allTopics: 'الكل',
    download: 'تحميل',
    details: 'التفاصيل',
    fileIn: (l: string) => (l === 'en' ? 'بالإنجليزية' : 'بالعربية'),
    about: 'من نحن',
    contact: 'تواصل معنا',
    share: 'شارك قصة شركتك',
    search: 'بحث',
    menu: 'القائمة',
    latest: 'الأحدث',
    seeAll: 'عرض الكل',
    readTime: (m: number) => (m <= 2 ? 'قراءة سريعة' : m <= 10 ? `${m} دقائق قراءة` : `${m} دقيقة قراءة`),
    by: 'فريق التحرير',
    related: 'اقرأ أيضًا',
    shareOn: 'شارك المقال',
    downloadPdf: 'تحميل المقال PDF',
    downloadFile: 'تحميل الملف',
    copyLink: 'انسخ الرابط',
    copied: 'تم نسخ الرابط',
    tags: 'الوسوم',
    noPosts: 'لا توجد مقالات في هذا القسم بعد.',
    storyTitle: 'شركتك عندها قصة تستحق أن تُروى؟',
    storyText: 'نكتب عن الشركات والأشخاص الذين يصنعون قطاع الرعاية الصحية في مصر والعالم العربي. احكِ لنا قصتكم، وفريق التحرير سيتواصل معك.',
    family: 'من عائلة Growtwopro',
    happeText: 'مؤتمر قطاع الأدوية والرعاية الصحية. حضر نسخته الثانية أكثر من 1,000 شخص، وريبسولوجي شريكه الإعلامي.',
    happeCta: 'تابع HAPPE 3',
    gtpText: 'برامج تطوير مهني للعاملين في قطاع الأدوية، من المندوب الجديد إلى مدير المديرين.',
    gtpCta: 'تعرّف على البرامج',
    openJobs: 'وظائف متاحة',
    apply: 'قدّم الآن',
    footerAbout: 'ريبسولوجي منصة إعلامية تنشر قصص شركات الأدوية والرعاية الصحية، وروّاد الصناعة، والأحداث، ودراسات السوق.',
    privacy: 'سياسة الخصوصية',
    rights: 'جميع الحقوق محفوظة',
    otherLang: 'English',
    otherLangCode: 'EN',
    inArabic: 'بالعربية',
    notFound: 'الصفحة غير موجودة',
    notFoundText: 'ربما تغيّر الرابط أو حُذفت الصفحة. جرّب البحث أو ارجع للرئيسية.',
    searchPlaceholder: 'ابحث في المقالات',
  },
  en: {
    home: 'Home',
    articles: 'All articles',
    jobs: 'Jobs',
    library: 'Library',
    libraryIntro: 'Free e-books, reports and practical guides for people working in pharma.',
    libraryEmpty: 'Files are on the way. They will appear here as soon as they are published.',
    fromLibrary: 'From the library',
    allTopics: 'All',
    download: 'Download',
    details: 'Details',
    fileIn: (l: string) => (l === 'en' ? 'In English' : 'In Arabic'),
    about: 'About',
    contact: 'Contact',
    share: 'Share your story',
    search: 'Search',
    menu: 'Menu',
    latest: 'Latest',
    seeAll: 'See all',
    readTime: (m: number) => (m <= 2 ? 'Quick read' : `${m} min read`),
    by: 'Editorial team',
    related: 'Read next',
    shareOn: 'Share this article',
    downloadPdf: 'Download as PDF',
    downloadFile: 'Download file',
    copyLink: 'Copy link',
    copied: 'Link copied',
    tags: 'Tags',
    noPosts: 'No articles in this section yet.',
    storyTitle: 'Does your company have a story worth telling?',
    storyText: 'We write about the companies and people building healthcare in Egypt and the Arab world. Tell us your story and our editors will get in touch.',
    family: 'Part of the Growtwopro family',
    happeText: 'The pharma and healthcare conference. More than 1,000 people attended HAPPE 2, and Repsology is its media partner.',
    happeCta: 'Follow HAPPE 3',
    gtpText: 'Career programs for people in pharma, from a new medical rep to a manager of managers.',
    gtpCta: 'See the programs',
    openJobs: 'Open jobs',
    apply: 'Apply now',
    footerAbout: 'Repsology publishes stories about pharma and healthcare companies, industry leaders, events and market studies.',
    privacy: 'Privacy policy',
    rights: 'All rights reserved',
    otherLang: 'العربية',
    otherLangCode: 'ع',
    inArabic: 'In Arabic',
    notFound: 'Page not found',
    notFoundText: 'The link may have changed or the page was removed. Try searching or go back home.',
    searchPlaceholder: 'Search articles',
  },
} as const;

/** Build a URL for the given language. Arabic lives at the root, English under /en/. */
export const url = (lang: Lang, path = '/') => {
  const p = path.startsWith('/') ? path : `/${path}`;
  return lang === 'ar' ? p : `/en${p === '/' ? '/' : p}`;
};

export const formatDate = (d: Date, lang: Lang) =>
  new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);

export const readMinutes = (text: string) => {
  const words = text.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
};
