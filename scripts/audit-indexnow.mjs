import fs from 'node:fs';
import path from 'node:path';
import { PROD_DIR, SITE_ORIGIN } from './_audit-utils.mjs';

const key = 'a4f8c29e7b1d40369e2f5c8a1d7b3e90';
const keyFileExists = fs.existsSync(path.join(PROD_DIR, `${key}.txt`));

// V2.0 changed/added indexable URLs only (never blindly submit entire unchanging archive)
const v2ChangedUrls = [
  `${SITE_ORIGIN}/`,
  `${SITE_ORIGIN}/airports/`,
  `${SITE_ORIGIN}/compare/`,
  `${SITE_ORIGIN}/price-history/`,
  `${SITE_ORIGIN}/verification/`,
  `${SITE_ORIGIN}/corrections/`,
  `${SITE_ORIGIN}/reports/`,
];

const payload = {
  host: 'jichangwangzhan.blog',
  key,
  keyLocation: `${SITE_ORIGIN}/${key}.txt`,
  urlList: v2ChangedUrls,
};

console.log(
  JSON.stringify(
    {
      module: 'audit-indexnow',
      mode: 'dry-run (submission requires authorized live deployment)',
      keyFileExists,
      changedUrlCount: v2ChangedUrls.length,
      payload,
    },
    null,
    2
  )
);
if (!keyFileExists) process.exit(1);
