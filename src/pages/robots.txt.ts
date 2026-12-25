import type { APIRoute } from 'astro';
import { IS_STAGING, SITE_URL } from '../lib/site-config';

export const prerender = true;

export const GET: APIRoute = () => {
  const body = IS_STAGING
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap-index.xml\n`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
