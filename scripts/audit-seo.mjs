import fs from 'node:fs';
import path from 'node:path';
import { NOINDEX_REL_PATHS, PROD_DIR, walkHtml } from './_audit-utils.mjs';

const files = walkHtml(PROD_DIR);
const titles = new Map();
const descriptions = new Map();
const issues = [];

for (const file of files) {
  const rel = path.relative(PROD_DIR, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() || '';
  const desc = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1]?.trim() || '';
  const h1Count = (html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || []).length;
  const robots = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i)?.[1] || '';
  const mainText = (html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!title) issues.push(`${rel}: missing title`);
  if (!desc) issues.push(`${rel}: missing description`);
  if (h1Count !== 1) issues.push(`${rel}: H1 count=${h1Count}`);
  if (mainText.length < 40) issues.push(`${rel}: empty or near-empty main body (${mainText.length} chars)`);

  if (NOINDEX_REL_PATHS.has(rel)) {
    if (!robots.includes('noindex')) issues.push(`${rel}: expected noindex`);
  } else {
    if (robots.includes('noindex')) issues.push(`${rel}: unexpected noindex`);
    if (title.includes('404')) issues.push(`${rel}: potential soft 404`);
    if (titles.has(title)) issues.push(`${rel}: duplicate title with ${titles.get(title)}`);
    else titles.set(title, rel);
    if (descriptions.has(desc)) issues.push(`${rel}: duplicate description with ${descriptions.get(desc)}`);
    else descriptions.set(desc, rel);
  }
}

console.log(JSON.stringify({ module: 'audit-seo', pages: files.length, issues }, null, 2));
if (issues.length > 0) process.exit(1);
