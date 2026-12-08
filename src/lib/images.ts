import sharp from 'sharp';
import { publicFile } from './files';

/** Smaller copies made by scripts/images.mjs after the build, at /media/w<width>/<name> */
export const IMAGE_WIDTHS = [480, 960];

const variantUrl = (src: string, w: number) => src.replace(/^\/media\//, `/media/w${w}/`);
const sizes = new Map<string, Promise<{ width: number; height: number } | null>>();

async function sizeOf(src: string) {
  if (!sizes.has(src)) {
    sizes.set(src, (async () => {
      const file = publicFile(src);
      if (!file) return null;
      try {
        const m = await sharp(file).metadata();
        return m.width && m.height ? { width: m.width, height: m.height } : null;
      } catch {
        return null;
      }
    })());
  }
  return sizes.get(src)!;
}

/**
 * <img> attributes for an image in /media/: width/height (no layout jump while loading)
 * and a srcset so phones download a smaller copy.
 */
export async function imgAttrs(src: string | undefined, sizesAttr: string) {
  if (!src) return {};
  if (!/^\/media\/[^/]+\.(webp|jpe?g|png)$/i.test(src)) return { src };
  const dim = await sizeOf(src);
  if (!dim) return { src };
  const smaller = IMAGE_WIDTHS.filter((w) => w < dim.width);
  return {
    src,
    width: dim.width,
    height: dim.height,
    ...(smaller.length && {
      srcset: [...smaller.map((w) => `${variantUrl(src, w)} ${w}w`), `${src} ${dim.width}w`].join(', '),
      sizes: sizesAttr,
    }),
  };
}
