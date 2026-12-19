import fs from 'node:fs';
import path from 'node:path';
import { PROD_DIR, relToCanonical, walkHtml } from './_audit-utils.mjs';

const files = walkHtml(PROD_DIR);
const seen = new Map();
const issues = [];

for (const file of files) {
  const rel = path.relative(PROD_DIR, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1] || '';
  const expected = relToCanonical(rel);
  if (canonical !== expected) {
    issues.push(`${rel}: canonical mismatch (expected ${expected}, got ${canonical})`);
  }
  if (seen.has(canonical)) {
    issues.push(`${rel}: duplicate canonical with ${seen.get(canonical)}`);
  } else {
    seen.set(canonical, rel);
  }
}

console.log(JSON.stringify({ module: 'audit-canonical', checked: files.length, issues }, null, 2));
if (issues.length > 0) process.exit(1);
