import fs from 'node:fs';

const brands = JSON.parse(fs.readFileSync('src/data/brands.json', 'utf8'));
const now = new Date('2026-12-18T00:00:00Z');
const stale = [];
const missingFields = [];

for (const b of brands) {
  if (!b.name || !b.slug || !b.affiliateUrl || !b.source || !b.verifiedDate || !b.plans?.length) {
    missingFields.push(b.slug || b.name);
  }
  const vDate = new Date(`${b.verifiedDate}T00:00:00Z`);
  const ageDays = Math.round((now - vDate) / (1000 * 60 * 60 * 24));
  if (Number.isNaN(ageDays) || ageDays > 30) {
    stale.push({ slug: b.slug, verifiedDate: b.verifiedDate, ageDays });
  }
}

console.log(
  JSON.stringify(
    {
      module: 'audit-data-freshness',
      brandCount: brands.length,
      planCount: brands.reduce((a, b) => a + b.plans.length, 0),
      missingFields,
      stale,
    },
    null,
    2
  )
);
if (missingFields.length > 0 || stale.length > 0) process.exit(1);
