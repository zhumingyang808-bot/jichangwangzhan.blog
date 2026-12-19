import { execSync } from 'node:child_process';
import path from 'node:path';

const mode = process.argv[2] === 'prod' ? 'prod' : 'preview';
const isIndexable = mode === 'prod' ? 'true' : 'false';
const outDir = mode === 'prod' ? 'dist-prod' : 'dist-preview';

const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

console.log(`[build-env] Building mode=${mode} PUBLIC_INDEXABLE=${isIndexable} outDir=${outDir}`);

execSync(`${npxCmd} astro build`, {
  stdio: 'inherit',
  env: {
    ...process.env,
    PUBLIC_INDEXABLE: isIndexable,
  },
});

console.log(`[build-env] Generating Pagefind index in ${outDir}/pagefind ...`);
execSync(`${npxCmd} pagefind --site ${outDir}`, {
  stdio: 'inherit',
});

console.log(`[build-env] Build complete at ${path.resolve(outDir)}`);
