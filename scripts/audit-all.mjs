import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.argv[2] || 'dist');
const brandsRaw = JSON.parse(fs.readFileSync(path.resolve('src/data/brands.json'), 'utf8'));
const expectedAffUrls = new Set(brandsRaw.map((b) => b.affiliateUrl));

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtml(full, list);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      list.push(full);
    }
  }
  return list;
}

const htmlFiles = walkHtml(distDir);
const forbiddenPhrases = [
  '未核实',
  '未测试',
  '商业指定顺序',
  '非实测排名',
  '本站尚未独立实测',
  '尚未实测',
  '规则待核实',
];

let totalAffiliateLinks = 0;
let missingTargetBlank = 0;
let missingSponsored = 0;
let missingNofollow = 0;
let missingNoopener = 0;
let missingNoreferrer = 0;
let modifiedAffUrl = 0;
let internalNofollow = 0;
const failedAffiliateItems = [];
const seoIssues = [];
const forbiddenHits = [];
const brokenInternalLinks = [];

const titles = new Map();
const descriptions = new Map();

const aTagRegex = /<a\b([^>]*)>/gi;
const attrRegex = /([a-zA-Z0-9:-]+)\s*=\s*"([^"]*)"/g;

function parseAttrs(attrStr) {
  const attrs = {};
  let m;
  attrRegex.lastIndex = 0;
  while ((m = attrRegex.exec(attrStr)) !== null) {
    attrs[m[1].toLowerCase()] = m[2];
  }
  return attrs;
}

function decodeHtmlEntities(str) {
  return str.replace(/&amp;/g, '&').replace(/&#38;/g, '&');
}

for (const file of htmlFiles) {
  const relPath = path.relative(distDir, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');

  // 1. Forbidden phrases check
  for (const phrase of forbiddenPhrases) {
    if (html.includes(phrase)) {
      forbiddenHits.push({ file: relPath, phrase });
    }
  }

  // 2. SEO checks
  const is404 = relPath === '404.html';
  const isSearch = relPath.startsWith('search/');
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];
  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);

  if (!titleMatch || !titleMatch[1].trim()) seoIssues.push(`${relPath}: missing <title>`);
  if (!descMatch || !descMatch[1].trim()) seoIssues.push(`${relPath}: missing description`);
  if (h1Matches.length !== 1) seoIssues.push(`${relPath}: H1 count is ${h1Matches.length}`);
  if (!canonicalMatch) seoIssues.push(`${relPath}: missing canonical`);

  if (!is404 && !isSearch && titleMatch && descMatch) {
    const t = titleMatch[1].trim();
    const d = descMatch[1].trim();
    if (titles.has(t)) seoIssues.push(`${relPath}: duplicate title with ${titles.get(t)}`);
    else titles.set(t, relPath);
    if (descriptions.has(d)) seoIssues.push(`${relPath}: duplicate description with ${descriptions.get(d)}`);
    else descriptions.set(d, relPath);
  }

  // 3. Links audit
  let match;
  aTagRegex.lastIndex = 0;
  while ((match = aTagRegex.exec(html)) !== null) {
    const attrs = parseAttrs(match[1]);
    const href = attrs.href ? decodeHtmlEntities(attrs.href) : '';
    const relTokens = (attrs.rel || '').toLowerCase().split(/\s+/).filter(Boolean);
    const isAff = attrs['data-affiliate-link'] === 'true' || expectedAffUrls.has(href);

    if (isAff) {
      totalAffiliateLinks += 1;
      const problems = [];
      if (attrs.target !== '_blank') {
        missingTargetBlank += 1;
        problems.push('missing target="_blank"');
      }
      if (!relTokens.includes('sponsored')) {
        missingSponsored += 1;
        problems.push('missing sponsored');
      }
      if (!relTokens.includes('nofollow')) {
        missingNofollow += 1;
        problems.push('missing nofollow');
      }
      if (!relTokens.includes('noopener')) {
        missingNoopener += 1;
        problems.push('missing noopener');
      }
      if (!relTokens.includes('noreferrer')) {
        missingNoreferrer += 1;
        problems.push('missing noreferrer');
      }
      if (!expectedAffUrls.has(href)) {
        modifiedAffUrl += 1;
        problems.push(`unknown/modified affiliate href: ${href}`);
      }
      if (problems.length > 0) {
        failedAffiliateItems.push({ file: relPath, href, problems });
      }
    } else if (href.startsWith('/')) {
      if (relTokens.includes('nofollow') || relTokens.includes('sponsored')) {
        internalNofollow += 1;
        failedAffiliateItems.push({ file: relPath, href, problems: ['internal link has nofollow/sponsored'] });
      }
      // Verify internal target exists in dist
      const cleanPath = href.split('#')[0].split('?')[0];
      if (cleanPath && !cleanPath.startsWith('/pagefind')) {
        const candidate1 = path.join(distDir, cleanPath.slice(1));
        const candidate2 = path.join(distDir, cleanPath.slice(1), 'index.html');
        if (!fs.existsSync(candidate1) && !fs.existsSync(candidate2)) {
          brokenInternalLinks.push({ file: relPath, href });
        }
      }
    }
  }
}

// 4. Content Chinese char counts & pairwise similarity
function countEffectiveCjk(mdBody) {
  const cleaned = mdBody
    .replace(/^---[\s\S]*?---/, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*`|_\-]/g, '');
  const matches = cleaned.match(/[\u4e00-\u9fa5]/g);
  return matches ? matches.length : 0;
}

const contentDirs = ['src/content/guides', 'src/content/knowledge'];
const contentStats = [];
for (const dir of contentDirs) {
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.md') && !f.endsWith('.mdx')) continue;
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const cjk = countEffectiveCjk(raw);
    contentStats.push({ file: `${dir}/${f}`, cjk });
  }
}
const shortArticles = contentStats.filter((s) => s.cjk < 1200);

// 5. Output report
const report = {
  distDir,
  scannedHtmlPages: htmlFiles.length,
  totalAffiliateLinks,
  missingTargetBlank,
  missingSponsored,
  missingNofollow,
  missingNoopener,
  missingNoreferrer,
  modifiedAffUrl,
  internalNofollow,
  failedAffiliateItems,
  forbiddenHits,
  seoIssues,
  brokenInternalLinks,
  articleCount: contentStats.length,
  minArticleCjk: Math.min(...contentStats.map((s) => s.cjk)),
  avgArticleCjk: Math.round(contentStats.reduce((a, b) => a + b.cjk, 0) / contentStats.length),
  shortArticles,
  sitemapExists: fs.existsSync(path.join(distDir, 'sitemap-index.xml')),
  robotsExists: fs.existsSync(path.join(distDir, 'robots.txt')),
  pagefindExists: fs.existsSync(path.join(distDir, 'pagefind/pagefind.js')),
  rssExists: fs.existsSync(path.join(distDir, 'rss.xml')),
};

console.log(JSON.stringify(report, null, 2));

const hasBlocking =
  missingTargetBlank > 0 ||
  missingSponsored > 0 ||
  missingNofollow > 0 ||
  missingNoopener > 0 ||
  missingNoreferrer > 0 ||
  modifiedAffUrl > 0 ||
  internalNofollow > 0 ||
  forbiddenHits.length > 0 ||
  seoIssues.length > 0 ||
  brokenInternalLinks.length > 0 ||
  shortArticles.length > 0;

if (hasBlocking) {
  console.error('\n[AUDIT FAILED] Blocking issues detected.');
  process.exit(1);
}
console.log('\n[AUDIT PASSED] Zero blocking issues.');
