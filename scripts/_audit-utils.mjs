import fs from 'node:fs';
import path from 'node:path';

export const PROD_DIR = path.resolve(process.argv[2] || 'dist-prod');
export const SITE_ORIGIN = 'https://jichangwangzhan.blog';
export const NOINDEX_REL_PATHS = new Set([
  '404.html',
  'search/index.html',
  'search-performance/index.html',
]);

export function walkHtml(dir = PROD_DIR, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, list);
    else if (entry.isFile() && entry.name.endsWith('.html')) list.push(full);
  }
  return list;
}

export function relToCanonical(rel) {
  if (rel === 'index.html') return `${SITE_ORIGIN}/`;
  if (rel === '404.html') return `${SITE_ORIGIN}/404/`;
  return `${SITE_ORIGIN}/${rel.replace(/index\.html$/, '')}`;
}
