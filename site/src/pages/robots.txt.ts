import type { APIRoute } from 'astro';
import { NOINDEX, SITE } from '../config';
export const GET: APIRoute = () =>
  new Response(NOINDEX ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
