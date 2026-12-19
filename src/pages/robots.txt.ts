import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '../data/site';

export const GET: APIRoute = () => {
  const isIndexable = import.meta.env.PUBLIC_INDEXABLE === 'true';

  const body = isIndexable
    ? [
        'User-agent: *',
        'Allow: /',
        'Disallow: /search/',
        '',
        `Sitemap: ${SITE_CONFIG.domain}/sitemap-index.xml`,
      ].join('\n')
    : [
        'User-agent: *',
        'Disallow: /',
      ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
