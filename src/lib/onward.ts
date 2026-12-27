// Release D (Web Dev Ask "The site refocused on the written record", §6–§7;
// the Editor's rulings 23 and 24 of 12 Nov 2026). One place for what a
// commentary page says about where it stands in the volume, so the title,
// the Next link, the foot pager, the "same question" links, the related
// articles, the sitemap and the feeds cannot disagree.
//
// EVERYTHING HERE IS DERIVED FROM THE COLLECTIONS AND GATED BY isVisible.
// A draft is never linked, and a version page (the `versions` collection) is
// never read here at all, so neither can enter any onward link.
import { getCollection } from 'astro:content';
import { commentaryUrl, articleUrl, volumeUrl, isVisible, closingRank, ARTICLES_URL } from './site';
import { byNumber, byVerse, isExcursus, isWholeStudy } from './studies';

type Entry = any; // a commentary entry

// --- Verses -----------------------------------------------------------------
/**
 * The verses a commentary page covers, for its title (ruling 23, measure 2):
 * the section's own `verseStart`/`verseEnd` where given, else the unit's
 * `passageRef`. "1:14–18", "1:1".
 */
export function pageVerses(d: {
  chapter: number;
  passageRef: string;
  verseStart?: number;
  verseEnd?: number;
}) {
  if (d.verseStart == null) return d.passageRef;
  const end = d.verseEnd != null && d.verseEnd !== d.verseStart ? `–${d.verseEnd}` : '';
  return `${d.chapter}:${d.verseStart}${end}`;
}

/**
 * The verse-led title, "John 1:14–18 · The Text: …" (ruling 23, measure 2).
 * English leads and the Greek in the page title stays. BaseHead appends
 * " — SECNT" for the <title>.
 */
export const verseLedTitle = (bookDisplay: string, d: Parameters<typeof pageVerses>[0] & { title: string }) =>
  `${bookDisplay} ${pageVerses(d)} · ${d.title}`;

// --- The volume, unit by unit ------------------------------------------------
export type Unit = {
  id: string; // e.g. john/1-4-to-5
  landing: Entry;
  pages: Entry[]; // the landing, then published sections by sectionNumber
  excursuses: Entry[]; // the commentary's own, in no run of studies
  complete: boolean; // the landing's passageComplete
};

export type Volume = { book: string; bookDisplay: string; title: string; units: Unit[] };

let cache: Map<string, Volume> | null = null;

/** Every published volume, its published units in the order of the text. */
async function volumes() {
  if (cache) return cache;
  const commentary = (await getCollection('commentary')).filter(isVisible);
  const vols = (await getCollection('volumes')).filter(isVisible);
  cache = new Map();
  for (const v of vols) {
    const book = v.data.book;
    const units: Unit[] = commentary
      .filter((e) => e.data.sectionType === 'unit-landing' && e.data.book === book)
      .sort(
        (a, b) =>
          closingRank(a.id) - closingRank(b.id) ||
          a.data.chapter - b.data.chapter ||
          (a.data.verseStart ?? 0) - (b.data.verseStart ?? 0) ||
          a.id.localeCompare(b.id)
      )
      .map((landing) => ({
        id: landing.id,
        landing,
        pages: [
          landing,
          ...commentary
            .filter((e) => e.id.startsWith(landing.id + '/') && !isExcursus(e))
            // A reshaped section's studies follow their numbers.
            .sort(landing.data.front ? byNumber : (a, b) => a.data.sectionNumber - b.data.sectionNumber),
        ],
        excursuses: commentary.filter((e) => e.id.startsWith(landing.id + '/') && isExcursus(e)).sort(byVerse),
        complete: landing.data.passageComplete === true,
      }));
    cache.set(book, { book, bookDisplay: v.data.bookDisplay, title: v.data.listTitle ?? v.data.title, units });
  }
  return cache;
}

export async function getVolume(book: string) {
  return (await volumes()).get(book) ?? null;
}

/** Every published commentary page in reading order, with its volume. */
export async function readingOrder() {
  const out: { entry: Entry; volume: Volume }[] = [];
  for (const v of (await volumes()).values()) {
    for (const u of v.units) for (const p of [...u.pages, ...u.excursuses]) out.push({ entry: p, volume: v });
  }
  return out;
}

// --- Onward from a page --------------------------------------------------------
export type Link = { url: string; label: string };

export type Onward =
  // the next published page in the same unit
  | { kind: 'page'; next: Link }
  // the unit's last published page: on to the next unit's landing (ruling
  // 24, measure 3). Given whenever a later unit is published, whether or not
  // this unit is marked complete, so the reader at the end of what is
  // published always has somewhere to go.
  | { kind: 'unit'; next: Link }
  // the Volume's last page, its last unit complete: the Volume contents and
  // the Articles (ruling 24, measure 3)
  | { kind: 'volume'; contents: Link; articles: Link | null }
  // the last published page of an unfinished last unit: "More to come"
  | { kind: 'more' }
  | { kind: 'none' };

const unitLabel = (v: Volume, u: Unit) =>
  `${v.bookDisplay} ${u.landing.data.passageRef} · ${u.landing.data.title}`;

/**
 * The place in the commentary an excursus is read from: the Introduction, or
 * the verse it follows ("## Verse 3", "## Verses 6–8") on its section's page.
 */
export async function backFrom(entry: Entry): Promise<Link> {
  const v = await getVolume(entry.data.book);
  if (entry.data.studyScope === 'whole') return { url: volumeUrl(entry.data.book), label: 'Introduction' };
  const u = v!.units.find((x) => entry.id.startsWith(x.id + '/'))!;
  const n = entry.data.verseStart;
  const head = [...(u.landing.body ?? '').matchAll(/^## (Verses? (\d+)(?:–(\d+))?)$/gm)].find((m) => n >= +m[2] && n <= +(m[3] ?? m[2]));
  if (!head) throw new Error(`Excursus ${entry.id}: its section has no heading for verse ${n}.`);
  const slug = head[1].toLowerCase().replace('–', '').replace(' ', '-');
  return { url: `${commentaryUrl(u.id)}#${slug}`, label: `${v!.bookDisplay} ${u.landing.data.passageRef}, ${head[1].toLowerCase()}` };
}

/**
 * The run of pages a page is read in: the section's commentary page and its
 * own studies; or, for a study of the whole passage, those studies alone.
 */
export function runOf(v: Volume, pageId: string): { pages: Entry[]; unitIndex: number } | null {
  const whole = v.units.flatMap((u) => u.pages).filter(isWholeStudy).sort(byNumber);
  if (whole.some((p) => p.id === pageId)) return { pages: whole, unitIndex: -1 };
  const unitIndex = v.units.findIndex((u) => u.pages.some((p) => p.id === pageId));
  if (unitIndex < 0) return null;
  return { pages: v.units[unitIndex].pages.filter((p) => !isWholeStudy(p)), unitIndex };
}

export async function onwardFrom(pageId: string): Promise<Onward> {
  const book = pageId.split('/')[0];
  const v = await getVolume(book);
  if (!v) return { kind: 'none' };
  const run = runOf(v, pageId);
  if (!run) return { kind: 'none' };
  // After the studies of the whole passage, the first section.
  const ui = run.unitIndex;
  const unit = v.units[ui];
  const pi = run.pages.findIndex((p) => p.id === pageId);

  // A reshaped section's front page leads on to the next section, not into
  // its own studies, which it links where they are needed (corpus FWI-195).
  const isFront = pi === 0 && unit?.landing.data.front;
  const nextPage = isFront ? undefined : run.pages[pi + 1];
  if (nextPage) {
    return {
      kind: 'page',
      next: {
        url: commentaryUrl(nextPage.id),
        label: nextPage.id === unit?.id ? 'Introduction' : nextPage.data.title,
      },
    };
  }
  // The commentary ends with its last section; the study of the whole is
  // reached from the Introduction and the left bar.
  const nextUnit = v.units.slice(ui + 1).find((u) => !isWholeStudy(u.landing));
  if (nextUnit) {
    return { kind: 'unit', next: { url: commentaryUrl(nextUnit.id), label: unitLabel(v, nextUnit) } };
  }
  if (!unit.complete) return { kind: 'more' };
  const hasArticles = (await getCollection('articles')).some((a) => !a.id.includes('/') && isVisible(a));
  return {
    kind: 'volume',
    contents: { url: volumeUrl(book), label: v.title },
    articles: hasArticles ? { url: ARTICLES_URL, label: 'Articles' } : null,
  };
}

// --- The same question in the other units --------------------------------------
// Ruling 24, measure 4: each The Text, Engagement with Prior Scholarship and
// Pastoral Hearing page links to its counterparts in the other units of its
// volume, derived from `sectionType`. Ruling 24's sixth measure (chosen links
// between exegesis and theology pages) is later work and is not built.
export const SAME_QUESTION_TYPES = ['text-critical', 'engagement', 'pastoral'] as const;

export async function sameQuestion(page: Entry): Promise<Link[]> {
  const type = page.data.sectionType;
  if (!(SAME_QUESTION_TYPES as readonly string[]).includes(type)) return [];
  const v = await getVolume(page.data.book);
  if (!v) return [];
  const out: Link[] = [];
  for (const u of v.units) {
    if (page.id.startsWith(u.id + '/')) continue;
    for (const p of u.pages) {
      if (p.data.sectionType === type) {
        out.push({ url: commentaryUrl(p.id), label: `${v.bookDisplay} ${u.landing.data.passageRef} · ${p.data.title}` });
      }
    }
  }
  return out;
}

// --- Articles and the passages they bear on ---------------------------------------
// Ruling 24, measure 5. An article names the passages it bears on in its
// optional `passages` field, as commentary unit ids ("john/1-14-to-18").
// Each published commentary page in those passages shows "Related article:
// …", and the article page lists those passages in return. The thesis's
// value is empty by the Editor's ruling of 14 Nov 2026 ("none for now").

/** Published articles naming the unit this page belongs to. */
export async function relatedArticles(pageId: string): Promise<Link[]> {
  const unitId = pageId.split('/').slice(0, 2).join('/');
  return (await getCollection('articles'))
    .filter((a) => !a.id.includes('/') && isVisible(a))
    .filter((a) => (a.data.passages ?? []).some((p: { id: string }) => p.id === unitId))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
    .map((a) => ({ url: articleUrl(a.id), label: a.data.title }));
}

/** The published passages an article names, as links to their pages. */
export async function articlePassages(refs: { id: string }[] = []): Promise<{ unit: Link; pages: Link[] }[]> {
  const passages = refs.map((r) => r.id);
  const known = new Set((await getCollection('commentary')).filter((e) => e.data.sectionType === 'unit-landing').map((e) => e.id));
  for (const p of passages) {
    if (!known.has(p)) throw new Error(`An article's passages names "${p}", which is not a commentary unit landing (e.g. john/1-14-to-18).`);
  }
  const out: { unit: Link; pages: Link[] }[] = [];
  for (const v of (await volumes()).values()) {
    for (const u of v.units) {
      if (!passages.includes(u.id)) continue;
      out.push({
        unit: { url: commentaryUrl(u.id), label: unitLabel(v, u) },
        pages: u.pages.slice(1).map((p) => ({ url: commentaryUrl(p.id), label: p.data.title })),
      });
    }
  }
  return out;
}
