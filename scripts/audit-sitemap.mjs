import fs from 'node:fs';
import path from 'node:path';
import { NOINDEX_REL_PATHS, PROD_DIR, relToCanonical, walkHtml } from './_audit-utils.mjs';

const sitemapIndex = path.join(PROD_DIR, 'sitemap-index.xml');
const sitemap0 = path.join(PROD_DIR, 'sitemap-0.xml');

if (!fs.existsSync(sitemapIndex) || !fs.existsSync(sitemap0)) {
  console.error('Missing sitemap-index.xml or sitemap-0.xml');
  process.exit(1);
}

const xml = fs.readFileSync(sitemap0, 'utf8');
const sitemapUrls = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));

const indexableUrls = new Set(
  walkHtml(PROD_DIR)
    .map((f) => path.relative(PROD_DIR, f).replace(/\\/g, '/'))
    .filter((rel) => !NOINDEX_REL_PATHS.has(rel))
    .map(relToCanonical)
);

const missingInSitemap = [...indexableUrls].filter((u) => !sitemapUrls.has(u));
const extraInSitemap = [...sitemapUrls].filter((u) => !indexableUrls.has(u));

console.log(
  JSON.stringify(
    {
      module: 'audit-sitemap',
      sitemapUrls: sitemapUrls.size,
      indexableUrls: indexableUrls.size,
      missingInSitemap,
      extraInSitemap,
    },
    null,
    2
  )
);
if (missingInSitemap.length > 0 || extraInSitemap.length > 0) process.exit(1);
