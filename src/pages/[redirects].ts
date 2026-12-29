// The redirect list for Cloudflare Pages, written at every build as
// dist/_redirects (Web Dev Ask "The site refocused on the written record",
// §4.1 and §4.2, Release B). It is GENERATED FROM THE COLLECTIONS, never kept
// by hand (§4.2), so it lands with the removals and cannot drift from them.
//
// Why a dynamic route: Astro ignores a page FILE whose name starts with "_",
// but not a route PARAMETER, so this one-path route writes dist/_redirects
// exactly, and the file comes from the same collections as every page.
//
// Every rule is a permanent (301) redirect, in both forms of the address, with
// and without the trailing slash. Cloudflare Pages reads _redirects before it
// serves a file, and allows 2,000 static rules; this list is far below that.
//
// 1. THE LECTURES, retired by the Editor on 28 Dec 2026 (corpus FWI-196).
//    Each old /lecture/ page goes to the page the lecture taught. Four rules
//    with placeholders cover them all.
// 2. THE TEACHING AIDS (§4.2). Every entry in the slides collection goes to
//    the commentary section its `section` names, or, without one, to the unit
//    landing its cycle names (`commentaryUnit`). A target that is not
//    published falls back to the commentary contents page, never to a 404.
// 3. THE AID INDEXES (§4.2). /slides/ and each slide-cycle page go to the
//    commentary contents page.
// 4. THE AID IMAGES. Removed after Release B on the Editor's word (13 Nov
//    2026); anything under /slides/<aid>/ goes where that aid's page goes.
import { getCollection } from 'astro:content';
import { commentaryUrl, normalizeId, isVisible, COMMENTARIES_URL, ARTICLES_URL } from '../lib/site';

export function getStaticPaths() {
  return [{ params: { redirects: '_redirects' } }];
}

export async function GET() {
  const commentary = await getCollection('commentary');
  const visibleIds = new Set(commentary.filter(isVisible).map((c) => c.id));
  // The commentaries are listed on the home page (corpus FWI-195), so an aid
  // with no published target goes there too.
  const contents = COMMENTARIES_URL;
  const rules: [string, string][] = [];
  // The aids' two images, removed on the Editor's word of 13 Nov 2026, go
  // where their page goes. One splat rule per aid: Cloudflare allows 100
  // such dynamic rules; the lectures' four below are the only others.
  const imageRules: [string, string][] = [];

  // 1. Lectures. Dynamic rules, so they are written last, with the aids'.
  const lectureRules: [string, string][] = ['/commentary/:book/:unit/', '/commentary/:book/:unit/:section/'].flatMap(
    (page): [string, string][] => [[`${page}lecture/`, page], [`${page}lecture`, page]]
  );

  // 2. Teaching aids.
  const cycles = await getCollection('slideCycles');
  const unitOfCycle = new Map(cycles.map((c) => [c.id, c.data.commentaryUnit]));
  for (const aid of await getCollection('slides')) {
    const sectionId = aid.data.section ? normalizeId(aid.data.section.id) : undefined;
    const unitId = aid.data.cycle ? unitOfCycle.get(aid.data.cycle.id) : undefined;
    const targetId = sectionId ?? unitId;
    const target = targetId && visibleIds.has(targetId) ? commentaryUrl(targetId) : contents;
    rules.push([`/slides/${aid.id}/`, target]);
    imageRules.push([`/slides/${aid.id}/*`, target]);
  }

  // 3. The aid indexes.
  rules.push(['/slides/', contents]);
  for (const cycle of cycles) rules.push([`/slides/${cycle.id}/`, contents]);

  // 5. The former contents pages: each work is listed on the home page.
  rules.push(['/commentary/', COMMENTARIES_URL], ['/articles/', ARTICLES_URL]);

  const seen = new Set<string>();
  const lines: string[] = [];
  for (const [from, to] of rules) {
    for (const src of [from, from.replace(/\/$/, '')]) {
      if (seen.has(src)) throw new Error(`[redirects] duplicate source ${src}`);
      seen.add(src);
      lines.push(`${src} ${to} 301`);
    }
  }
  // Dynamic (splat and placeholder) rules after every static one.
  for (const [src, to] of [...imageRules, ...lectureRules]) lines.push(`${src} ${to} 301`);
  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
