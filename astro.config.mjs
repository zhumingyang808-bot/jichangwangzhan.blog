import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

const isIndexable = process.env.PUBLIC_INDEXABLE === 'true';

export default defineConfig({
  site: 'https://jichangwangzhan.blog',
  output: 'static',
  outDir: isIndexable ? './dist-prod' : './dist-preview',
  trailingSlash: 'always',
  integrations: [
    mdx(),
    ...(isIndexable
      ? [
          sitemap({
            filter: (page) => {
              const pathname = new URL(page).pathname;
              return (
                !pathname.startsWith('/404') &&
                !pathname.startsWith('/search') &&
                !pathname.startsWith('/search-performance')
              );
            },
          }),
        ]
      : []),
  ],
  build: {
    format: 'directory',
  },
});
