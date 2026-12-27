// The lecture site's redirects, written to `_redirects` for Cloudflare Pages.
// An old introduction to a section stood at the section's own address; when the
// Lecture on its successor study is published, that address leads there
// (lib/episodes.ts; corpus FWI-196).
import type { APIRoute } from 'astro';
import { getEpisodes } from '../lib/episodes';

export const getStaticPaths = () => [{ params: { redirects: '_redirects' } }];

export const GET: APIRoute = async () => {
  const { moved } = await getEpisodes();
  const rules = moved.flatMap(([from, to]) => [`${from} ${to} 301`, `${from.replace(/\/$/, '')} ${to} 301`]);
  return new Response(rules.join('\n') + (rules.length ? '\n' : ''), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
