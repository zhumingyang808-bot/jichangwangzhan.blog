import fs from 'node:fs';
import path from 'node:path';

const HOST = 'jichangwangzhan.blog';
const ORIGIN = `https://${HOST}`;
const KEY = 'a4f8c29e7b1d40369e2f5c8a1d7b3e90';
const KEY_LOCATION = `${ORIGIN}/${KEY}.txt`;
const SITEMAP_PATH = path.resolve(process.argv[2] || 'dist-prod/sitemap-0.xml');

async function main() {
  if (!fs.existsSync(SITEMAP_PATH)) {
    console.error(`[indexnow] Sitemap not found at ${SITEMAP_PATH}. Run "npm run build:prod" first.`);
    process.exit(1);
  }

  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

  if (urlList.length === 0) {
    console.error('[indexnow] No URLs found in sitemap.');
    process.exit(1);
  }

  console.log(`[indexnow] Verifying live key file: ${KEY_LOCATION}`);
  try {
    const verifyRes = await fetch(KEY_LOCATION, { method: 'GET' });
    const body = (await verifyRes.text()).trim();
    if (!verifyRes.ok || body !== KEY) {
      console.log(
        `[indexnow] Live key verification not ready (HTTP ${verifyRes.status}). Skipping submission until domain is deployed.`
      );
      return;
    }
  } catch (err) {
    console.log(
      `[indexnow] Domain ${HOST} is not live/resolvable yet (${err.message}). Skipping submission until Cloudflare Pages deployment is active.`
    );
    return;
  }

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  console.log(`[indexnow] Submitting ${urlList.length} URLs to Bing IndexNow...`);
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  console.log(`[indexnow] Bing IndexNow response: HTTP ${res.status} ${res.statusText}`);
  if (res.status !== 200 && res.status !== 202) {
    const text = await res.text();
    console.error(`[indexnow] Submission failed: ${text}`);
    process.exit(1);
  }
  console.log('[indexnow] Submission accepted by IndexNow (note: acceptance does not guarantee immediate indexing).');
}

main();
