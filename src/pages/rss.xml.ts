import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_CONFIG } from '../data/site';

export const GET: APIRoute = async (context) => {
  const guides = (await getCollection('guides')).filter((g) => g.data.status === 'ready');
  const knowledge = (await getCollection('knowledge')).filter((k) => k.data.status === 'ready');

  const items = [
    ...guides.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: new Date(entry.data.pubDate),
      link: `/guides/${entry.id}/`,
    })),
    ...knowledge.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: new Date(entry.data.pubDate),
      link: `/knowledge/${entry.id}/`,
    })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: `${SITE_CONFIG.name} · 专题指南与知识库`,
    description: SITE_CONFIG.description,
    site: context.site ?? SITE_CONFIG.domain,
    items,
  });
};
