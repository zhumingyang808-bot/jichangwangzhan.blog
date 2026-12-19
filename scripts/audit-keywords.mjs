import fs from 'node:fs';
import path from 'node:path';

const kwFile = fs.readFileSync('src/data/keywords.ts', 'utf8');
const hubKeywords = [...kwFile.matchAll(/primaryKeyword:\s*'([^']+)'/g)].map((m) => m[1]);

const articleKeywords = [];
for (const dir of ['src/content/guides', 'src/content/knowledge']) {
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.md')) continue;
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const kw = raw.match(/primaryKeyword:\s*"([^"]+)"/)?.[1] || '';
    articleKeywords.push({ file: `${dir}/${f}`, kw });
  }
}

const all = [...hubKeywords.map((kw) => ({ file: 'src/data/keywords.ts', kw })), ...articleKeywords];
const seen = new Map();
const duplicates = [];
for (const item of all) {
  if (!item.kw) duplicates.push(`${item.file}: empty primaryKeyword`);
  else if (seen.has(item.kw)) duplicates.push(`${item.file}: duplicates "${item.kw}" from ${seen.get(item.kw)}`);
  else seen.set(item.kw, item.file);
}

console.log(
  JSON.stringify(
    { module: 'audit-keywords', totalMapped: all.length, duplicates },
    null,
    2
  )
);
if (duplicates.length > 0) process.exit(1);
