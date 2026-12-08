// Makes the smaller image copies that the pages list in srcset (see src/lib/images.ts).
// Runs after `astro build`: for each image directly in dist/media, writes dist/media/w480/ and w960/ versions
// when the original is wider. Results are cached in .cache/img by file content, so unchanged images are not redone.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const WIDTHS = [480, 960]; // keep in sync with IMAGE_WIDTHS in src/lib/images.ts
const MEDIA = path.resolve('dist/media');
const CACHE = path.resolve('.cache/img');
fs.mkdirSync(CACHE, { recursive: true });

let made = 0, reused = 0;
for (const name of fs.readdirSync(MEDIA)) {
  if (!/\.(webp|jpe?g|png)$/i.test(name)) continue;
  const src = path.join(MEDIA, name);
  if (!fs.statSync(src).isFile()) continue;
  const buf = fs.readFileSync(src);
  const { width } = await sharp(buf).metadata();
  const hash = crypto.createHash('sha1').update(buf).digest('hex');
  for (const w of WIDTHS) {
    if (!width || w >= width) continue;
    const out = path.join(MEDIA, `w${w}`, name);
    const cached = path.join(CACHE, `${hash}-${w}${path.extname(name)}`);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    if (fs.existsSync(cached)) {
      fs.copyFileSync(cached, out);
      reused++;
      continue;
    }
    let img = sharp(buf).resize({ width: w });
    img = /\.webp$/i.test(name) ? img.webp({ quality: 78 }) : /\.png$/i.test(name) ? img.png() : img.jpeg({ quality: 80 });
    await img.toFile(out);
    fs.copyFileSync(out, cached);
    made++;
  }
}
console.log(`images: ${made} made, ${reused} from cache`);
