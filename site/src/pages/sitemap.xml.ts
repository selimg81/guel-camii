import type { APIRoute } from 'astro';
import { SITE } from '../config';
const alt = `<xhtml:link rel="alternate" hreflang="de" href="${SITE.url}/"/><xhtml:link rel="alternate" hreflang="tr" href="${SITE.url}/tr/"/>`;
const urls = [
  `<url><loc>${SITE.url}/</loc>${alt}</url>`,
  `<url><loc>${SITE.url}/tr/</loc>${alt}</url>`,
  `<url><loc>${SITE.url}/impressum/</loc></url>`,
  `<url><loc>${SITE.url}/datenschutz/</loc></url>`,
];
export const GET: APIRoute = () =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
