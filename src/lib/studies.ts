// The studies behind a section, by strand (corpus FWI-195). One place for the
// left bar (VolumeNav) and the shelf at a section's foot (StudyShelf), so the
// two lists cannot differ. Derived from the published pages.
import { getCollection } from 'astro:content';
import { commentaryUrl, isVisible } from './site';

const STRANDS: [string, string[]][] = [
  ['Text', ['text-critical']],
  ['Exegesis', ['exegesis', 'synthesis']],
  ['Architecture', ['framing']],
  ['Theology', ['theology']],
  ['Background', ['introduction', 'engagement', 'pastoral']],
];

/** A section's pages in the order its studies are listed. */
export const byStrand = (
  a: { data: { sectionType: string; sectionNumber: number } },
  b: { data: { sectionType: string; sectionNumber: number } },
) => {
  const rank = (t: string) => STRANDS.findIndex(([, types]) => types.includes(t));
  return rank(a.data.sectionType) - rank(b.data.sectionType) || a.data.sectionNumber - b.data.sectionNumber;
};

/**
 * The study of the whole Prologue. It is not a section of the commentary, which
 * ends with the last section's text (the Editor, 26 Dec 2026).
 */
export const isWholeStudy = (unitId: string) => unitId.endsWith('/summary-and-conclusion');

// "Exegesis: GREEK — English" → the English, with the Greek beside it.
const GREEK = /[\u0370-\u03FF\u1F00-\u1FFF]/;
function split(title: string) {
  const bare = title.replace(/^(The Text|Architecture|Exegesis|Theology): /, '');
  const i = bare.indexOf(' — ');
  if (i > 0 && GREEK.test(bare.slice(0, i))) return { text: bare.slice(i + 3), greek: bare.slice(0, i) };
  return { text: bare, greek: null };
}

export type Study = { id: string; url: string; text: string; greek: string | null };

export async function strandsOf(unitId: string): Promise<{ label: string; items: Study[] }[]> {
  const pages = (await getCollection('commentary'))
    .filter((e) => e.id.startsWith(unitId + '/') && isVisible(e))
    .sort((a, b) => a.data.sectionNumber - b.data.sectionNumber);
  return STRANDS.map(([label, types]) => ({
    label,
    items: pages
      .filter((p) => types.includes(p.data.sectionType))
      .map((p) => ({ id: p.id, url: commentaryUrl(p.id), ...split(p.data.title) })),
  })).filter((s) => s.items.length > 0);
}
