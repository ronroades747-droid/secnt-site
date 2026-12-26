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

type Page = { id: string; data: { study?: number; studyScope?: string } };

/** Studies in the order of their numbers. */
export const byNumber = (a: Page, b: Page) => (a.data.study ?? Infinity) - (b.data.study ?? Infinity);

/** A study of the whole passage, not of one section. */
export const isWholeStudy = (e: Page) => e.data.studyScope === 'whole';

// "Exegesis: GREEK — English" → the English, with the Greek beside it.
const GREEK = /[\u0370-\u03FF\u1F00-\u1FFF]/;
function split(title: string) {
  const bare = title.replace(/^(The Text|Architecture|Exegesis|Theology): /, '');
  const i = bare.indexOf(' — ');
  if (i > 0 && GREEK.test(bare.slice(0, i))) return { text: bare.slice(i + 3), greek: bare.slice(0, i) };
  return { text: bare, greek: null };
}

export type Study = { id: string; url: string; number?: number; text: string; greek: string | null };

const studyOf = (p: any): Study => ({ id: p.id, url: commentaryUrl(p.id), number: p.data.study, ...split(p.data.title) });

/** A section's own studies, by strand. */
export async function strandsOf(unitId: string): Promise<{ label: string; items: Study[] }[]> {
  const pages = (await getCollection('commentary'))
    .filter((e) => e.id.startsWith(unitId + '/') && isVisible(e) && !isWholeStudy(e))
    .sort(byNumber);
  return STRANDS.map(([label, types]) => ({
    label,
    items: pages.filter((p) => types.includes(p.data.sectionType)).map(studyOf),
  })).filter((s) => s.items.length > 0);
}

/** The studies of the whole passage. */
export async function wholeStudies(book: string): Promise<Study[]> {
  return (await getCollection('commentary'))
    .filter((e) => e.data.book === book && isVisible(e) && isWholeStudy(e))
    .sort(byNumber)
    .map(studyOf);
}
