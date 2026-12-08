// Runs before the build. Stops it when public/media holds a file type the site doesn't serve,
// or a file over its size limit. The limits live in src/data/rules.json, which also sets the Pages CMS upload fields.
import fs from 'node:fs';
import path from 'node:path';

const MB = 1024 * 1024;
const rules = JSON.parse(fs.readFileSync('src/data/rules.json', 'utf8'));
const LIMITS = {
  images: { ext: rules.images.extensions, max: rules.images.maxMB * MB },
  documents: { ext: rules.documents.extensions, max: rules.documents.maxMB * MB },
};

const DIR = path.resolve('public/media');
const problems = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { walk(full); continue; }
    const rel = path.relative(DIR, full);
    const ext = path.extname(e.name).slice(1).toLowerCase();
    const kind = Object.values(LIMITS).find((k) => k.ext.includes(ext));
    if (!kind) { problems.push(`${rel}: .${ext || '(none)'} files are not allowed`); continue; }
    const size = fs.statSync(full).size;
    if (size > kind.max) problems.push(`${rel}: ${(size / MB).toFixed(1)} MB is over the ${kind.max / MB} MB limit`);
  }
};
if (fs.existsSync(DIR)) walk(DIR);
if (problems.length) {
  console.error('check-media: fix these files in public/media before building:\n  ' + problems.join('\n  '));
  process.exit(1);
}
console.log('check-media: ok');
