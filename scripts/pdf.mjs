// Makes the PDF behind each article's "download" button.
// Runs after `astro build`. Astro marks every page that needs a PDF with
// <meta name="repsology:pdf" content="/downloads/....pdf">, so the article list, the draft rules
// and the front matter parsing all come from Astro's own content schema, at any folder depth.
// Each marked page is served from dist/ on a local-only server and printed with Chrome.
// PDFs are cached in .cache/pdf by the page's content, so unchanged articles are not printed again.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { chromium } from 'playwright-core';

const DIST = path.resolve('dist');
const CACHE = path.resolve('.cache/pdf');

/** Resolve a site path to a file inside dist/, or null if it would land outside it */
function distFile(sitePath) {
  const file = path.resolve(DIST, '.' + path.posix.normalize('/' + sitePath));
  const rel = path.relative(DIST, file);
  return !rel.startsWith('..') && !path.isAbsolute(rel) ? file : null;
}

// ---------- which pages need a PDF (read from the built pages)
const jobs = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'pagefind' && e.name !== 'media') walk(full); continue; }
    if (e.name !== 'index.html') continue;
    const html = fs.readFileSync(full, 'utf8');
    const m = html.match(/<meta name="repsology:pdf" content="([^"]+)"/);
    if (!m) continue;
    const out = m[1].startsWith('/downloads/') && m[1].endsWith('.pdf') ? distFile(m[1]) : null;
    if (!out) { console.error(`pdf: skipped ${full}: bad PDF path ${m[1]}`); continue; }
    const url = '/' + path.relative(DIST, path.dirname(full)).split(path.sep).join('/') + '/';
    jobs.push({ url: url.replace(/^\/+/, '/'), out, html });
  }
};
walk(DIST);
if (!jobs.length) {
  console.log('pdf: no articles with a download button');
  process.exit(0);
}

// ---------- cache key: the page itself plus the files it uses (images, CSS, fonts)
function cacheKey(job) {
  const h = crypto.createHash('sha256').update(job.html);
  const refs = [...job.html.matchAll(/(?:src|href|srcset)="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(' ')[0]));
  for (const ref of [...new Set(refs)].filter((r) => r.startsWith('/')).sort()) {
    const f = distFile(decodeURIComponentSafe(ref.split(/[?#]/)[0]));
    if (f && fs.existsSync(f) && fs.statSync(f).isFile()) h.update(ref).update(String(fs.statSync(f).size));
  }
  return h.digest('hex');
}
function decodeURIComponentSafe(s) {
  try { return decodeURIComponent(s); } catch { return s; }
}

// ---------- find Chrome (GitHub's Ubuntu runners ship with Google Chrome)
const candidates = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
const executablePath = candidates.find((p) => p && fs.existsSync(p));

// ---------- tiny static server for dist/, reachable from this machine only
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.xml': 'application/xml' };
const server = http.createServer((req, res) => {
  let p;
  try {
    p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  } catch {
    return res.writeHead(400).end('Bad request');
  }
  let file = distFile(p);
  if (!file) return res.writeHead(403).end();
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

// ---------- print
let browser, context, base, failed = 0, made = 0, reused = 0;
async function launch() {
  if (!executablePath) throw new Error('Chrome not found. Set CHROME_PATH to a Chrome or Chromium binary.');
  try {
    return await chromium.launch({ executablePath }); // sandboxed
  } catch (e) {
    // Some build machines (containers, root users) can't start Chrome's sandbox.
    // Only our own built pages are opened and every outside request is blocked, so we allow this fallback.
    console.warn(`pdf: Chrome sandbox unavailable here (${e.message.split('\n')[0]}). Retrying without it.`);
    return chromium.launch({ executablePath, args: ['--no-sandbox'] });
  }
}

fs.mkdirSync(CACHE, { recursive: true });
for (const job of jobs) {
  const key = cacheKey(job);
  const cached = path.join(CACHE, `${key}.pdf`);
  fs.mkdirSync(path.dirname(job.out), { recursive: true });
  if (fs.existsSync(cached)) {
    fs.copyFileSync(cached, job.out);
    reused++;
    continue;
  }
  try {
    if (!browser) {
      await new Promise((r) => server.listen(0, '127.0.0.1', r));
      browser = await launch();
      // no service workers, no outside requests: the PDF only ever sees our own files
      context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: false });
      base = `http://127.0.0.1:${server.address().port}`;
      await context.route('**/*', (route) => (route.request().url().startsWith(base + '/') ? route.continue() : route.abort()));
    }
    const page = await context.newPage();
    const res = await page.goto(base + job.url, { waitUntil: 'networkidle' });
    if (!res || !res.ok()) throw new Error(`page answered ${res ? res.status() : 'nothing'}`);
    await page.evaluate(async () => {
      document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = 'eager'));
      await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
      await document.fonts.ready;
    });
    await page.pdf({
      path: job.out,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: '<div style="width:100%;font-size:8px;color:#7a8c86;text-align:center;font-family:sans-serif"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
    });
    await page.close();
    fs.copyFileSync(job.out, cached);
    made++;
    console.log(`pdf: ${job.url} -> ${path.relative(DIST, job.out)}`);
  } catch (e) {
    failed++;
    console.error(`pdf: failed ${job.url}: ${e.message}`);
  }
}
if (browser) await browser.close();
if (server.listening) server.close();
console.log(`pdf: ${made} made, ${reused} from cache, ${failed} failed`);
if (failed) process.exit(1);
