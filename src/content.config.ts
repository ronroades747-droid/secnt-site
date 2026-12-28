// @ts-check
import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * SECNT content schema — Jn 1:1–3 foundation.
 *
 * Governing structure: Site Structure Handoff — Revised (May 29) plus the
 * May 30 architectural lock (three registers: series / volume / unit).
 *
 * Four collections, one per register:
 *   - frontmatter — series-register pages framing the work (About SECNT,
 *     Methodology, Architecture Principles, Citing). Single-level siblings
 *     at site root.
 *   - volumes     — volume-register pages, one per NT book commented on.
 *     The Commentary-on-John landing lives here.
 *   - commentary  — unit-register pages. One entry per published Commentary
 *     section. Schema is count-agnostic (no upper bound on sectionNumber).
 *   - lectures    — one entry per section that has a lecture. Strict
 *     one-to-one: one lecture, one video, no embedded sequences.
 *
 * Lecture 1 (unit-landing pairing): a lecture entry pairs to the unit-
 * landing commentary entry the same way every other lecture pairs to its
 * section. The URL difference is rendering only — the unit-landing template
 * embeds its lecture inline on the landing rather than at a /lecture/ child
 * route. Schema stays uniform.
 *
 * Schema principle: THE PATH OWNS IDENTITY; FRONTMATTER OWNS PRESENTATION.
 * No `passageSlug` field — the folder IS the slug. `passageRef` stated
 * explicitly for the typographic en-dash the URL cannot carry.
 *
 * Labeling: only descriptive title and verse reference are reader-facing.
 * Numeric folder prefixes are routing/order only. No research-internal
 * apparatus appears in this data model.
 *
 * License field: every entry carries `license` explicitly with the SPDX
 * identifier (default and overwhelmingly common value: 'CC-BY-4.0'). This
 * makes every markdown file self-describing for archival, preservation, and
 * machine-harvest purposes — the license travels with the source, not just
 * with the template. The site is openly licensed; explicit licensing on
 * every entry honors that commitment in the source itself.
 *
 * Start minimal, extend deliberately. Optional fields carry sensible defaults.
 */

// ---------------------------------------------------------------------------
// Shared: section type
// ---------------------------------------------------------------------------
const sectionType = z.enum([
  'unit-landing',
  // A unit landing's former text, moved behind a reshaped section as a study
  // (corpus FWI-195; the Editor's rulings of 26 Dec 2026).
  'introduction',
  // A question the commentary stops to answer at length, in its own voice, with
  // the full study behind it (corpus FWI-195; the Editor's rulings 44 and 45 of
  // 27 Dec 2026). Not a study: it has no number and stands in no run of studies.
  'excursus',
  'text-critical',
  'framing',
  'exegesis',
  'synthesis',
  'theology',
  'engagement',
  'pastoral',
  // A volume's bibliography (corpus Development Plan decision 7, the Editor's
  // rulings of 8 Dec 2026): one page after the closing unit, rendered by the
  // unit route and reached from the volume Contents, never a section.
  'bibliography',
]);

// SPDX license identifier. Locked as an enum to prevent silent drift (the
// failure mode of a free-form string is that variants like 'CC BY 4.0' or
// 'cc-by-4.0' validate but break machine-harvest consistency). SECNT publishes
// everything under CC-BY-4.0; if a future entry ever requires a different
// license (e.g. CC0-1.0 for a public-domain figure), expand this enum — a
// deliberate, reviewable schema change rather than an accidental hand-edit.
// SPDX is case-sensitive and hyphen-precise: https://spdx.org/licenses/
const license = z.enum(['CC-BY-4.0']).default('CC-BY-4.0');

// ---------------------------------------------------------------------------
// Shared: reader-facing architectural diagram
// ---------------------------------------------------------------------------
// One figure. The commentary `diagram` field is either one of these or an
// array of them (a page may carry several) — see the field's note below.
const diagramObject = z.object({
  src: z.string(),
  alt: z.string(),
  caption: z.string().optional(),
  position: z.enum(['top', 'bottom', 'anchor']).default('bottom'),
});

// ---------------------------------------------------------------------------
// Collection: frontmatter  —  series register
// ---------------------------------------------------------------------------
const frontmatter = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/frontmatter' }),
  schema: () =>
    z.object({
      title: z.string(),
      description: z.string(),
      author: z.string().default('Ronald E. Roades'),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      order: z.number().int().min(0),
      group: z.string().optional(),
      license,
      draft: z.boolean().default(false),
      revisions: z
        .array(z.object({ date: z.coerce.date(), note: z.string() }))
        .default([]),
    }),
});

// ---------------------------------------------------------------------------
// Collection: volumes  —  volume register
// ---------------------------------------------------------------------------
const volumes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/volumes' }),
  schema: () =>
    z.object({
      title: z.string(),
      description: z.string(),
      book: z.string(),
      bookDisplay: z.string(),
      // The commentary's name on the home page's list, and the small line above
      // it (the Editor, 26 Dec 2026). Absent → the title and the book.
      listTitle: z.string().optional(),
      passage: z.string().optional(),
      // The heading of its studies of the whole passage, in the left bar.
      wholeLabel: z.string().optional(),
      author: z.string().default('Ronald E. Roades'),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      // See commentary.revised — same standard, same semantics.
      revised: z.coerce.date().optional(),
      license,
      draft: z.boolean().default(false),
      revisions: z
        .array(z.object({ date: z.coerce.date(), note: z.string() }))
        .default([]),
    }),
});

// ---------------------------------------------------------------------------
// Collection: articles  —  article register
// ---------------------------------------------------------------------------
// Top-level section parallel to Commentary (IA decision, June 6, 2026).
// Designed against the first real article — the 1974 M.A. thesis. Articles
// take two shapes, both in this one collection, with path owning identity:
//   - single-page article: one file, articles/slug.md; the body carries the
//     full prose (or the landing prose for a born-print PDF artifact)
//   - chaptered article (theses): a folder, articles/slug/index.md as the
//     article landing plus articles/slug/NN-or-name.md chapter children,
//     publishing chapter by chapter under the incremental-exposure rhythm
//     (the landing lists published chapters; `complete` retires the
//     "More to come" line, like passageComplete on commentary landings)
// An entry whose id contains '/' is a chapter; chapters require
// chapterNumber for ordering. Start minimal, extend deliberately.
const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: () =>
    z.object({
      title: z.string(),
      description: z.string(),
      author: z.string().default('Ronald E. Roades'),
      // Site publication date — drives the reverse-chronological listing.
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      // See commentary.revised — same standard, same semantics. A new
      // `revised` date cuts a dated version (Release C, ruling 14; the
      // Editor's ruling of 13 Nov 2026 gave articles this field rather than
      // reading `updated`, which is left as it was).
      revised: z.coerce.date().optional(),
      // Provenance of a work first produced elsewhere/earlier, rendered under
      // the title and in the listing (e.g. "M.A. thesis, Wheaton College,
      // June 1974"). Omitted for articles original to SECNT.
      provenance: z.string().optional(),
      // Chapters only: ordering within the parent article (routing/order,
      // never reader-facing — the title carries the reader-facing name).
      chapterNumber: z.number().int().positive().optional(),
      // Article landing only: flipped true in the commit that publishes the
      // final chapter; retires the "More to come" line.
      complete: z.boolean().default(false),
      // A LISTING ONLY (the Editor, 28 Dec 2026: "List it without the text"):
      // the article is under peer review and its text is not posted. The page
      // is listed on the home page and in the footer, but carries no citation
      // block, version, publication date or Scholar tags, and is in neither
      // feed. Remove the field, and set `date`, in the commit that posts the
      // text: that commit is then version 1, and the feeds announce it.
      textPending: z.boolean().default(false),
      // The artifact, for born-print articles. `src` is a site-absolute path
      // under /articles/ in public/ (PDFs bypass the asset pipeline).
      // The passages the article bears on (Release D, ruling 24, measure 5):
      // commentary unit ids, e.g. john/1-14-to-18, checked at build against
      // the collection. Each published commentary page in a named passage
      // shows "Related article: …", and the article page lists those pages
      // in return. Empty for the thesis by the Editor's ruling of 14 Nov
      // 2026 ("none for now"), so no line shows until he names a passage.
      passages: z.array(reference('commentary')).default([]),
      pdf: z
        .object({
          src: z.string(),
          // Block label; default suits a born-print article whose PDF IS the
          // article. Override when the PDF is secondary (e.g. a facsimile
          // alongside a digital publication text).
          label: z.string().default('The article (PDF)'),
          pages: z.number().int().positive().optional(),
          sizeMB: z.number().positive().optional(),
          note: z.string().optional(),
        })
        .optional(),
      license,
      draft: z.boolean().default(false),
      revisions: z
        .array(z.object({ date: z.coerce.date(), note: z.string() }))
        .default([]),
    }),
});

// ---------------------------------------------------------------------------
// Collection: commentary  —  unit register
// ---------------------------------------------------------------------------
const commentary = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/commentary' }),
  schema: () =>
    z.object({
      title: z.string(),
      description: z.string(),
      author: z.string().default('Ronald E. Roades'),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),

      // Most-recent substantive revision date, per the Publication & Revision
      // Dates standard (13 Jun 2026). A deliberate editorial act set by
      // Production at go-live (alongside flipping `draft`), NOT git-derived and
      // distinct from the heavier `revisions[]` changelog; present only once a
      // substantive revision has occurred. Surfaces at the page foot
      // ("Revised …") and as schema.org dateModified.
      revised: z.coerce.date().optional(),

      book: z.string().default('john'),
      chapter: z.number().int().positive(),
      passageRef: z.string(),

      sectionNumber: z.number().int().min(0),
      verseStart: z.number().int().positive().optional(),
      verseEnd: z.number().int().positive().optional(),

      sectionType,

      // Optional group label rendered on the volume landing's Contents above
      // the first row that carries a new value — a sub-grouping WITHIN a unit,
      // below the segment level the sidebar derives from sectionType. First use:
      // the Jn 1:6–13 Exegesis rows, grouped under the Draft's three "Beat"
      // headings plus the synthesis close (Cycle Plan §III.1: the beats are
      // structural dividers, not pages, and may be rendered on the Contents as
      // group labels over the verse rows). Dev-owned, set at scaffold; reader-
      // facing text only — never research apparatus. Consecutive rows sharing a
      // value share one label; a row without one closes the group. This is the
      // "option b" the site.ts segment-grouping note anticipated, scoped to the
      // Contents page (the unit-nav rail is unchanged). Editor's ruling, 3 Sep
      // 2026, at the Jn 1:6–13 scaffold.
      tocGroup: z.string().optional(),

      // Reader-facing architectural diagram(s). `src` is a relative ./ path to an
      // SVG co-located beside this entry's .md. Diagram.astro inlines the SVG
      // into the page DOM (not an <img>), so it inherits the site's SBL BibLit
      // (Greek matches the running prose) and the Visual Register palette tokens
      // (currentColor / --color-gold / --color-meta). The path is resolved
      // against the entry's file path at build; a missing file throws.
      //
      // position: 'top' | 'bottom' render the figure outside the body, above or
      // below it. 'anchor' renders it INSIDE the body at a <!-- diagram -->
      // marker (see remark-diagram-anchor) — for a figure that belongs after the
      // paragraph introducing it and before the sub-section that walks it.
      //
      // A page may carry MORE THAN ONE diagram: set `diagram` to an array of
      // these objects (the Jn 1:4–5 §4.1 and §5.4 pages each carry two). A single
      // object is still accepted and is the common case — consumers normalize to
      // an array via `asDiagrams()` in site.ts. Ordering is significant: top and
      // bottom diagrams render in array order; anchor diagrams fill the body's
      // `<!-- diagram -->` markers in array order (Nth anchor → Nth marker).
      diagram: z.union([diagramObject, diagramObject.array().min(1)]).optional(),

      license,
      draft: z.boolean().default(false),
      revisions: z
        .array(z.object({ date: z.coerce.date(), note: z.string() }))
        .default([]),

      hasLecture: z.boolean().default(true),

      // Unit-landing only. Marks a passage as fully published ("exhausted").
      // While false, the unit-landing page shows a "more to come" line; flip to
      // true in the same commit that publishes the passage's final pair and the
      // line retires itself. Ignored on section entries.
      passageComplete: z.boolean().default(false),

      // Unit-landing only. THE RESHAPED FORM (corpus FWI-195, `Reshape/`; the
      // Editor's rulings of 26 Dec 2026): the unit's own address carries a short
      // commentary, verse by verse, and the unit's other pages stand behind it
      // as studies. Present → the landing renders as that page. `passage` is the
      // translation, one item per verse; it is the page's menu, and each verse
      // links to its "Verse N" heading in the body.
      // A study's number (corpus: Reshape/Studies — Numbered List.md). Given once
      // and never changed, because the printed book carries it. `whole` marks a
      // study of the whole passage, listed apart from the sections.
      study: z.number().int().positive().optional(),
      studyScope: z.enum(['whole']).optional(),
      // Excursus only: the full study it is made from. `studyScope: whole` puts it
      // under the Introduction; otherwise `verseStart` is the verse it follows.
      excursusOf: reference('commentary').optional(),
      front: z
        .object({ passage: z.array(z.object({ v: z.number().int().positive(), text: z.string() })).min(1) })
        .optional(),
    }),
});

// ---------------------------------------------------------------------------
// Collection: lectures  —  lecture register (paired to commentary entries)
// ---------------------------------------------------------------------------
const lectures = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/lectures' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    // Conditional, per the Publication & Revision Dates standard: a lecture
    // carries one only if it is ever substantively re-cut under Quality-over-
    // Time governance. Same semantics as commentary.revised.
    revised: z.coerce.date().optional(),

    sectionRef: reference('commentary'),
    // A Lecture made from a numbered study (corpus FWI-196). It replaces the
    // old lecture on the same study: see podcast/lib/episodes.ts.
    studyLecture: z.boolean().default(false),

    bunnyVideoId: z.string(),
    slidesPdf: z.string().optional(),
    duration: z.string().optional(),

    // The lecture's voice track, for listening with the screen locked (Web Dev
    // Ask "Lecture audio player", 2 Oct 2026). A full https URL on the audio
    // host, audio.secnt.org (Bunny Storage behind a pull zone — the files run
    // past Cloudflare Pages' 25 MiB cap, so they are never served from this
    // repo). Copied at the flip from the pair's Build, never derived from the
    // slug: the path is the corpus cycle folder plus the voice track's own
    // committed file name, and it is case-sensitive. Absent → no player.
    audioUrl: z
      .string()
      .url()
      .refine((u) => u.startsWith('https://'), { message: 'audioUrl must be an https URL' })
      .optional(),

    license,
    draft: z.boolean().default(false),
  }),
});


// ---------------------------------------------------------------------------
// Collection: slideCycles  —  Teaching Aids cycle indexes
// ---------------------------------------------------------------------------
// RELEASE B (Web Dev Ask "The site refocused on the written record", §4.2):
// the /slides/ pages are gone, and this collection and `slides` below build
// no page. They are kept as data for one purpose: src/pages/[redirects].ts
// reads them at every build to redirect each old /slides/ address (QR-baked
// into published video) to its commentary page. The notes below describe the
// pages as they were.
//
// One entry per completed cycle whose shorts run has opened (Shorts Program
// Plan §2/§4; Shorts Web Dev Handoff, 19 Aug 2026, §2 Route 2). The entry's
// body is the cycle introduction (supplied by Commentary Production); the
// template appends the cycle's slide list — published pages linked at their
// canonical /slides/<slug>/ URLs, unpublished ones listed with their
// committed publish date (the cycle page is the run's public calendar, per
// the Editor's ruling of 19 Aug 2026). Path owns identity: the entry id is
// the URL segment under /slides/ (e.g. john-1-1-to-3). Cycle files carry no
// numeric prefix and so need no `generateId`; if they are ever numbered, they
// need the same strip the slides loader carries below, for the same reason —
// this collection shares the /slides/ namespace with it.
const slideCycles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/slide-cycles' }),
  schema: () =>
    z.object({
      title: z.string(), // reader-facing, e.g. "John 1:1–3"
      description: z.string(),
      book: z.string().default('john'),
      // Commentary unit-landing id this cycle's onward links resolve to,
      // e.g. 'john/1-1-to-3' (the route tier, Shorts Program Plan §1).
      commentaryUnit: z.string(),
      // Listing order on the Teaching Aids landing (routing/order only).
      order: z.number().int().min(0),
      date: z.coerce.date().optional(),
      revised: z.coerce.date().optional(),
      license,
      draft: z.boolean().default(false),
    }),
});

// ---------------------------------------------------------------------------
// Collection: slides  —  shorts resource pages (Teaching Aids)
// ---------------------------------------------------------------------------
// One entry per short (Shorts Program Plan §2, D13). Path owns identity: the
// entry id IS the locked short URL's slug — /slides/<slug>/ is QR-baked into
// published video and can never change (decisions-locked.md, Decision 6).
// Frontmatter is Web-Dev-owned; the body (notes prose + the required
// Pedagogical task section) is supplied by Commentary Production per short.
// The served slide images lived in public/slides/<slug>/ as <slug>-16x9.jpg
// and <slug>-9x16.jpg. They were removed on the Editor's word of
// 13 Nov 2026, after Release B; their old addresses redirect with the page's.
// No shorts-register internal apparatus (SS index IDs, Build numbers)
// appears anywhere in this public repo.
// Audience tag — the public label registry (handoff memo §2, Editor's
// audience-tags ruling, 20 Aug 2026 revision): names the floor, not the
// ceiling. Tokens are public-safe; internal audience codes never appear in
// this repo (Public-Facing Materials Discipline). The labels and chips that
// displayed it left with the pages (Release B).
const audience = z.enum([
  'for-everyone',
  'new-to-the-bible',
  'familiar-with-scripture',
  'students-and-teachers',
]);

// Filenames carry an NN- run-order prefix (the first-run publication order,
// the same number the corpus short folders carry) so the directory sorts in
// run order in both repos; `generateId` strips it, leaving the id exactly the
// locked slug. The prefix is a filename convention only — it never reaches an
// id, a URL, or an asset path. The pattern is `^\d+-`, deliberately not
// `^\d{2}-`: a mistyped `4-` must still be stripped, because a two-digit
// pattern would silently leave it in the id and re-point that page's QR code
// at a 404. The same holds for the redirects that replaced the pages: the id
// is the old address they match.
const slides = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/slides',
    generateId: ({ entry }) => entry.replace(/\.md$/, '').replace(/^\d+-/, ''),
  }),
  schema: () =>
    z
      .object({
        title: z.string(),
        description: z.string().optional(),
        // WHERE THE AID HANGS — one of these two, and D47 turns the page from
        // the first to the second.
        //
        // `cycle` is the original attachment: the aid belongs to a run listed
        // on the /slides index. It is OPTIONAL since D47 and the index is
        // CLOSED to new entries (D47 sec 6) — the twenty-six aids of the John
        // 1:1-3 run are its final content, and no aid built under D47 joins it.
        //
        // `section` is D47 sec 4's replacement: the commentary section this
        // aid's lecture taught. The commentary template finds the aid by
        // matching this against the section's own id — from the collection,
        // never from a hand-maintained list, which is the whole point of the
        // requirement. It also carries the aid's PUBLISHED STATE (D47 sec 3):
        // an aid with a section has no flip of its own and is live exactly
        // when that section is live, so one flip publishes the commentary
        // page, its lecture and its aid together.
        //
        // The migration (D47 sec 6, scheduled by the Editor's ruling of 20 Sep
        // 2026) gives each existing aid a `section` WHILE IT KEEPS its
        // `cycle`, so it is reachable from both at once and none is ever
        // unreachable while the change runs. When the last has crossed, the
        // index and its nav link retire and the cycle-shaped fields go with
        // them.
        cycle: reference('slideCycles').optional(),
        section: reference('commentary').optional(),
        audience,
        // The publication date of the short this page pairs with, given by the
        // Editor when he names the slide (one at a time, 16 Sep 2026) — gates
        // release and drives the cycle index's "Coming" line until then.
        // Distinct from `date` (go-live, set at the flip like every page).
        //
        // OPTIONAL since D47 sec 3, which abolished the aid's own flip: an aid
        // carrying a `section` carries neither `scheduled` nor a meaningful
        // `draft`, deriving both from that section. The field survives for the
        // three dated slots of 21, 23 and 25 September and retires with the
        // Cloudflare cron and the build's date guard after the last is live —
        // A SEPARATE TRACK from the index retirement above, and the two must
        // not be collapsed: doing so either strands the dated slots or retires
        // the index early.
        scheduled: z.coerce.date().optional(),
        date: z.coerce.date().optional(),
        revised: z.coerce.date().optional(),
        // Accessibility text for the displayed slide; a plain default is
        // derived from the title when absent.
        imageAlt: z.string().optional(),
        license,
        draft: z.boolean().default(false),
      })
      // Both optional, but never both absent. An aid with neither is reachable
      // from nowhere — not listed on the index, not shown on any commentary
      // page — and would build a live page that nothing links to.
      .refine((d) => d.cycle !== undefined || d.section !== undefined, {
        message:
          'A teaching aid must carry `section` (the commentary section its lecture taught) or ' +
          '`cycle` (a /slides run index). An aid with neither is reachable from nowhere. ' +
          'Aids built under D47 carry `section`.',
        path: ['section'],
      }),
});

// ---------------------------------------------------------------------------
// Collection: cards  —  quotation cards (the pair's card, in the aid's place)
// ---------------------------------------------------------------------------
// One entry per quotation card (corpus: Production Pair Loop Rev 36; the
// Editor's rulings of 28 Oct 2026, "1-5 as recommended"). From pair 23 a card
// takes the teaching aid's place; the aids already published stay, and a
// section may carry both. Path owns identity: the entry id is the card's id in
// the corpus Card Inventory, lower-cased (jn1-613-22), and /cards/<id>/ is its
// page. Served images live in public/cards/<id>/ under derived names —
// <id>.jpg (1080 square, for display) and <id>-2048.jpg (the full card, the
// download) — see cardImageUrl in site.ts; no per-entry asset fields.
//
// Like a D47 aid, a card has no flip of its own: it is live exactly when the
// commentary section it names is live (isCardVisible in site.ts).
// The quotation is the source's, cited in full; only the card's design is
// ours to license.
const cards = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cards' }),
  schema: () =>
    z.object({
      title: z.string(), // the quotation's opening words, for the page title
      description: z.string().optional(),
      section: reference('commentary'),
      quotation: z.string(), // exactly as set on the card, without its marks
      voice: z.string(), // e.g. "John Calvin"
      verse: z.string(), // e.g. "John 1:13"
      source: z.string(), // the full citation, markdown italics allowed
      // A prayer card (the Editor, 29 Oct 2026): the commentary's own words,
      // shown without quotation marks, its "voice" the attribution line
      // ("A prayer on John 1:6–13").
      prayer: z.boolean().default(false),
      imageAlt: z.string(),
      date: z.coerce.date().optional(),
      revised: z.coerce.date().optional(),
      license,
      draft: z.boolean().default(false),
    }),
});

// ---------------------------------------------------------------------------
// Collection: versions  —  dated versions of commentary and article pages
// ---------------------------------------------------------------------------
// Release C, Ask §5.2. Generated at every build and dev start from the Git
// history by src/lib/versions.mjs into src/content/versions/ (git-ignored):
// each file is a page EXACTLY as committed in the commit that set its date,
// so its frontmatter is whatever that page carried then. The schema is
// therefore deliberately loose: it names only what the version template
// reads and lets the rest pass. The id is the version's own path,
// "<kind>/<page id>/v/<YYYY-MM-DD>", e.g.
// "commentary/john/1-14-to-18/01-the-text/v/2026-11-12".
const versions = defineCollection({
  loader: glob({
    pattern: '**/index.md',
    base: './src/content/versions',
    generateId: ({ entry }) => entry.replace(/\/index\.md$/, ''),
  }),
  schema: () =>
    z
      .object({
        title: z.string(),
        description: z.string().optional(),
        diagram: z.any().optional(),
      })
      .passthrough(),
});

export const collections = { frontmatter, volumes, commentary, lectures, articles, slides, slideCycles, cards, versions };
