import fs from 'node:fs';
import path from 'node:path';

const prodDir = path.resolve('dist-prod');
const previewDir = path.resolve('dist-preview');
const brands = JSON.parse(fs.readFileSync('src/data/brands.json', 'utf8'));

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, list);
    else if (entry.isFile() && entry.name.endsWith('.html')) list.push(full);
  }
  return list;
}

const prodHtml = walkHtml(prodDir);
const indexableUrls = new Set();
const noindexPages = [];
const canonicalErrors = [];
const jsonLdErrors = [];
const pagefindErrors = [];

for (const file of prodHtml) {
  const rel = path.relative(prodDir, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  const isSpecial =
    rel === '404.html' ||
    rel === 'search/index.html' ||
    rel === 'search-performance/index.html';
  const expectedUrlPath =
    rel === 'index.html'
      ? '/'
      : rel === '404.html'
      ? '/404/'
      : '/' + rel.replace(/index\.html$/, '');
  const expectedCanonical = `https://jichangwangzhan.blog${expectedUrlPath}`;

  const robotsMatch = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i);
  const robots = robotsMatch ? robotsMatch[1] : '';
  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  const canonical = canonicalMatch ? canonicalMatch[1] : '';

  if (canonical !== expectedCanonical) {
    canonicalErrors.push({ rel, expectedCanonical, actual: canonical });
  }

  if (isSpecial) {
    if (!robots.includes('noindex')) {
      noindexPages.push(`${rel} missing noindex (got: ${robots})`);
    }
    if (html.includes('data-pagefind-body')) {
      pagefindErrors.push(`${rel} should not have data-pagefind-body`);
    }
  } else {
    if (robots.includes('noindex')) {
      noindexPages.push(`${rel} wrongly marked noindex`);
    }
    if (!html.includes('data-pagefind-body')) {
      pagefindErrors.push(`${rel} missing data-pagefind-body`);
    }
    indexableUrls.add(expectedCanonical);
  }

  const ldRegex = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  let m;
  let ldCount = 0;
  while ((m = ldRegex.exec(html)) !== null) {
    ldCount += 1;
    try {
      const parsed = JSON.parse(m[1]);
      if (!parsed['@type']) jsonLdErrors.push(`${rel}: JSON-LD missing @type`);
    } catch (e) {
      jsonLdErrors.push(`${rel}: invalid JSON-LD (${e.message})`);
    }
  }
  if (ldCount < 2) {
    jsonLdErrors.push(`${rel}: expected >= 2 JSON-LD blocks, got ${ldCount}`);
  }
}

// Sitemap bidirectional diff
const sitemap0Path = path.join(prodDir, 'sitemap-0.xml');
const sitemap0 = fs.readFileSync(sitemap0Path, 'utf8');
const sitemapUrls = new Set([...sitemap0.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));

const inHtmlNotSitemap = [...indexableUrls].filter((u) => !sitemapUrls.has(u));
const inSitemapNotHtml = [...sitemapUrls].filter((u) => !indexableUrls.has(u));

// Brand order & completeness
const expectedTop6 = ['kuaili', 'jilianyun', 'guangnianti', 'dalaoyun', 'guangsuyun', 'muguangjiasu'];
const actualTop6 = brands.slice(0, 6).map((b) => b.slug);
const top6Match = JSON.stringify(expectedTop6) === JSON.stringify(actualTop6);

// Pairwise 4-gram Jaccard similarity across 35 articles
function get4Grams(text) {
  const clean = text.replace(/^---[\s\S]*?---/, '').replace(/[^\u4e00-\u9fa5]/g, '');
  const set = new Set();
  for (let i = 0; i <= clean.length - 4; i++) {
    set.add(clean.slice(i, i + 4));
  }
  return set;
}

const articles = [];
for (const dir of ['src/content/guides', 'src/content/knowledge']) {
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.md')) continue;
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const kwMatch = raw.match(/primaryKeyword:\s*"([^"]+)"/);
    const intentMatch = raw.match(/intent:\s*"([^"]+)"/);
    articles.push({
      file: `${dir}/${f}`,
      primaryKeyword: kwMatch?.[1] || '',
      intent: intentMatch?.[1] || '',
      grams: get4Grams(raw),
    });
  }
}

const duplicateKeywords = [];
const seenKw = new Set();
for (const a of articles) {
  if (seenKw.has(a.primaryKeyword)) duplicateKeywords.push(a.primaryKeyword);
  seenKw.add(a.primaryKeyword);
}

let maxSimilarity = 0;
let maxSimPair = null;
for (let i = 0; i < articles.length; i++) {
  for (let j = i + 1; j < articles.length; j++) {
    const A = articles[i].grams;
    const B = articles[j].grams;
    let inter = 0;
    for (const g of A) if (B.has(g)) inter++;
    const union = A.size + B.size - inter;
    const sim = union > 0 ? inter / union : 0;
    if (sim > maxSimilarity) {
      maxSimilarity = sim;
      maxSimPair = [articles[i].file, articles[j].file, Number(sim.toFixed(4))];
    }
  }
}

// Preview robots check
const previewRobots = fs.readFileSync(path.join(previewDir, 'robots.txt'), 'utf8').trim();
const previewHasNoindex = fs.readFileSync(path.join(previewDir, 'index.html'), 'utf8').includes('noindex, nofollow');

const result = {
  prodHtmlCount: prodHtml.length,
  indexablePageCount: indexableUrls.size,
  sitemapUrlCount: sitemapUrls.size,
  inHtmlNotSitemap,
  inSitemapNotHtml,
  noindexPages,
  canonicalErrors,
  jsonLdErrors,
  pagefindErrors,
  brandCount: brands.length,
  top6Match,
  articleCount: articles.length,
  duplicateKeywords,
  maxArticle4GramJaccard: maxSimPair,
  previewRobots,
  previewHasNoindex,
  previewSitemapExists: fs.existsSync(path.join(previewDir, 'sitemap-index.xml')),
};

console.log(JSON.stringify(result, null, 2));

if (
  inHtmlNotSitemap.length > 0 ||
  inSitemapNotHtml.length > 0 ||
  noindexPages.length > 0 ||
  canonicalErrors.length > 0 ||
  jsonLdErrors.length > 0 ||
  pagefindErrors.length > 0 ||
  !top6Match ||
  duplicateKeywords.length > 0 ||
  !previewHasNoindex
) {
  process.exit(1);
}
