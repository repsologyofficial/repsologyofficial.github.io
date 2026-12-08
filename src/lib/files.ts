import path from 'node:path';

const PUBLIC = path.resolve(process.cwd(), 'public');

/**
 * Turn a site path like /media/report.pdf into a file path inside public/.
 * Returns null for anything that would resolve outside public/ (for example ../ tricks),
 * so build-time file reads can never reach other files on the machine.
 */
export function publicFile(sitePath: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURI(sitePath.split(/[?#]/)[0]);
  } catch {
    return null;
  }
  const file = path.resolve(PUBLIC, '.' + path.posix.normalize('/' + decoded));
  const rel = path.relative(PUBLIC, file);
  return rel && !rel.startsWith('..') && !path.isAbsolute(rel) ? file : null;
}
