import fs from 'node:fs';
import path from 'node:path';
import { NOINDEX_REL_PATHS, PROD_DIR, walkHtml } from './_audit-utils.mjs';

const files = walkHtml(PROD_DIR);
const inboundCounts = new Map();
for (const f of files) {
  const rel = path.relative(PROD_DIR, f).replace(/\\/g, '/');
  if (!NOINDEX_REL_PATHS.has(rel)) {
    const urlPath = rel === 'index.html' ? '/' : '/' + rel.replace(/index\.html$/, '');
    inboundCounts.set(urlPath, 0);
  }
}

const broken = [];
const internalNofollow = [];
const aTagRegex = /<a\b([^>]*)>/gi;

for (const file of files) {
  const rel = path.relative(PROD_DIR, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  let m;
  aTagRegex.lastIndex = 0;
  while ((m = aTagRegex.exec(html)) !== null) {
    const href = m[1].match(/href="([^"]*)"/i)?.[1] || '';
    const relAttr = (m[1].match(/rel="([^"]*)"/i)?.[1] || '').toLowerCase();
    if (!href.startsWith('/')) continue;
    if (relAttr.includes('nofollow') || relAttr.includes('sponsored')) {
      internalNofollow.push({ file: rel, href });
    }
    const clean = href.split('#')[0].split('?')[0];
    if (!clean || clean.startsWith('/pagefind') || clean.endsWith('.xml') || clean.endsWith('.txt')) continue;
    const c1 = path.join(PROD_DIR, clean.slice(1));
    const c2 = path.join(PROD_DIR, clean.slice(1), 'index.html');
    if (!fs.existsSync(c1) && !fs.existsSync(c2)) {
      broken.push({ file: rel, href });
    } else if (inboundCounts.has(clean)) {
      inboundCounts.set(clean, inboundCounts.get(clean) + 1);
    }
  }
}

const orphans = [...inboundCounts.entries()]
  .filter(([u, count]) => u !== '/' && count === 0)
  .map(([u]) => u);

console.log(
  JSON.stringify(
    { module: 'audit-internal-links', broken, internalNofollow, orphans },
    null,
    2
  )
);
if (broken.length > 0 || internalNofollow.length > 0 || orphans.length > 0) process.exit(1);
