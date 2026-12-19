import { execSync } from 'node:child_process';

const mode = process.argv[2] === 'preview' ? 'preview' : 'prod';
const isIndexable = mode === 'prod' ? 'true' : 'false';

console.log(`[preview-env] Starting astro preview for ${mode === 'prod' ? 'dist-prod' : 'dist-preview'}`);
execSync('npx.cmd astro preview', {
  stdio: 'inherit',
  env: {
    ...process.env,
    PUBLIC_INDEXABLE: isIndexable,
  },
});
