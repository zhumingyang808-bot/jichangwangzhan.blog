import { execSync } from 'node:child_process';

const scripts = [
  'scripts/audit-seo.mjs',
  'scripts/audit-keywords.mjs',
  'scripts/audit-canonical.mjs',
  'scripts/audit-internal-links.mjs',
  'scripts/audit-content-quality.mjs',
  'scripts/audit-data-freshness.mjs',
  'scripts/audit-indexnow.mjs',
  'scripts/audit-sitemap.mjs',
];

for (const script of scripts) {
  console.log(`\n=== Running ${script} ===`);
  execSync(`node ${script} dist-prod`, { stdio: 'inherit' });
}

console.log('\n[V2.0 RELEASE AUDIT] All 8 modular audits PASSED.');
