// Makes a PDF for every article that has "download: true" and no attached file.
// Runs after `astro build`: serves dist/ locally, prints each article page with Chrome,
// and saves it to dist/downloads/<slug>.pdf (English: dist/downloads/en/<slug>.pdf).
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright-core';

const DIST = path.resolve('dist');
const POSTS = path.resolve('src/content/posts');

// ---------- which articles need a PDF
const jobs = [];
for (const lang of ['ar', 'en']) {
  const dir = path.join(POSTS, lang);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const fm = (fs.readFileSync(path.join(dir, f), 'utf8').match(/^---\n([\s\S]*?)\n---/) || [])[1] || '';
    const on = /^download:\s*true\s*$/m.test(fm);
    const hasFile = /^file:\s*["']?[^\s"']+/m.test(fm);
    const draft = /^draft:\s*true\s*$/m.test(fm);
    if (on && !hasFile && !draft) {
      const slug = f.replace(/\.md$/, '');
      jobs.push({ url: lang === 'ar' ? `/${slug}/` : `/en/${slug}/`, out: path.join(DIST, 'downloads', lang === 'ar' ? '' : 'en', `${slug}.pdf`) });
    }
  }
}
if (!jobs.length) {
  console.log('pdf: no articles with download: true');
  process.exit(0);
}

// ---------- find Chrome (GitHub's Ubuntu runners ship with Google Chrome)
const candidates = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
const executablePath = candidates.find((p) => p && fs.existsSync(p));
if (!executablePath) {
  console.error('pdf: Chrome not found. Set CHROME_PATH to a Chrome or Chromium binary.');
  process.exit(1);
}

// ---------- tiny static server for dist/
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.xml': 'application/xml' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = path.join(DIST, p);
  if (!file.startsWith(DIST)) return res.writeHead(403).end();
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

// ---------- print
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const page = await browser.newPage();
// keep analytics and outside requests out of the PDF run
await page.route('**/*', (route) => (route.request().url().startsWith(base) ? route.continue() : route.abort()));
let failed = 0;
for (const job of jobs) {
  try {
    await page.goto(base + job.url, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = 'eager'));
      await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
      await document.fonts.ready;
    });
    fs.mkdirSync(path.dirname(job.out), { recursive: true });
    await page.pdf({
      path: job.out,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: '<div style="width:100%;font-size:8px;color:#7a8c86;text-align:center;font-family:sans-serif"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
    });
    console.log(`pdf: ${job.url} -> ${path.relative(DIST, job.out)}`);
  } catch (e) {
    failed++;
    console.error(`pdf: failed ${job.url}: ${e.message}`);
  }
}
await browser.close();
server.close();
if (failed) process.exit(1);
