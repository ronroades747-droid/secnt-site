# Publishing a Pair — Production Runbook

> **The Lectures and the podcast are retired** (the Editor, 28 December 2026; corpus FWI-196). There is no longer a `lectures` collection, a lecture half, a Bunny video or a podcast feed. Everything below on *Half two*, `bunnyVideoId`, `audioUrl`, `sectionRef` and the lecture site stands only as the record. A commentary page or study is published on its own. `podcast.secnt.org` is now a forwarder to secnt.org (`podcast/_redirects`), built by `npm run build:podcast`.

*How to take locked Brief prose and a finished lecture and put them live together on secnt.org. Suggested home in the repo: `docs/publishing-a-pair.md`. Supersedes the separate `publishing-a-lecture.md` and `publishing-a-commentary-section.md` runbooks.*

The unit of publication is a **pair**: one Commentary section and the lecture that teaches it. They go live together, in one commit, because the site exposes a pair only when both halves are published. Each half is one Markdown file — the section in the `commentary` collection, the lecture in the `lectures` collection — and both already exist in the repo as stubs with correct frontmatter. Publishing is editing those files and pushing. No template or schema changes are ever needed.

This runbook has three parts: the **rhythm** that governs when things appear, then the two **halves** (section, lecture), then **going live** and the checklist.

---

## The publishing rhythm — incremental exposure

**The site exposes only what is published.** A passage appears on the volume landing only once its first pair is live; its table of contents lists only published pairs and grows as more go live; each pair becomes visible and clickable the moment its own commit lands. There is no "stage the whole cycle and flip it all at once" step — pairs publish one at a time, roughly every day or two, and the live volume always shows finished work and never a "coming" slot.

The order, once per passage:

1. **Open the volume (one time per book).** Set `draft: false` on `src/content/volumes/john.md`. The volume landing (`/commentary/john/`) goes live, opening with its description; no passages are listed yet.

2. **Open the passage (first pair).** Publish the unit landing and Lecture 1 together — `draft: false` on both `commentary/john/1-1-to-3/index.md` and `lectures/john/1-1-to-3/index.md`, `date` set, push. This single trigger makes the passage appear on the volume landing and brings its page into existence: Lecture 1 embeds inline, the TOC lists whatever is published so far, and the line `More to come; check back soon.` shows beneath it.

3. **Publish each pair as it's finished.** Flip the section file and its paired lecture file to `draft: false` in the same commit, set their `date`, push. The pair joins the TOC as a clickable entry and gets its own page. Repeat as each pair lands.

4. **Close the passage (last pair).** In the same commit that publishes the final pair, also set `passageComplete: true` on the unit-landing `index.md`. The `More to come` line retires itself. **This flag is the only manual signal that a passage is finished — nothing infers it, so don't forget it on the last commit.** It goes on the passage `index.md` only, never on the section files.

The **Introduction to John** (volume front-matter) follows the same rule: published last, gated the same way, no reserved or greyed slot — the volume simply opens with its description until the Introduction goes live.

---

## The one rule that prevents almost every mistake

**The stub owns the frontmatter. You supply the body prose only.**

Open the existing section file, leave everything between the `---` fences untouched, and paste the section's prose underneath. Do not rewrite the frontmatter, do not replace the file wholesale, and do not open the body with a title heading.

Why this is the rule and not a preference: the commentary schema (`src/content.config.ts`) requires four fields that have **no default** — `chapter`, `passageRef`, `sectionNumber`, and `sectionType`. A file missing any of them fails the build. Development set those correctly when it built the tree, so they are already in the stub. Pasting prose under them keeps them intact; replacing the file drops them and breaks the build. Identity and presentation belong to the schema and the template; the Brief's prose is the only thing Production adds.

*(One production-owned exception lives in the body: the diagram placeholder marker — see **Diagrams** below.)*

---

## Where the files live

```
src/content/commentary/john/1-1-to-3/NN-slug.md   ← the section
src/content/lectures/john/1-1-to-3/NN-slug.md     ← its paired lecture
```

One file each, sharing the same `NN-slug`. The filename is the section's slug and folder.

**The unit landing is the exception:** the section is `commentary/john/1-1-to-3/index.md` (it has `sectionNumber: 0`, `sectionType: unit-landing`, and carries the §1–§3 front-matter prose), and its lecture is `lectures/john/1-1-to-3/index.md`. Lecture 1 is linked from the landing exactly as every other lecture is from its section. See *The landing* below.

---

## Half one — the Commentary section

### The frontmatter — Development-owned, do not edit

For reference only. These are already set in every stub. Production never adds, removes, or changes them.

| Field | Set by | Notes |
| --- | --- | --- |
| `title` | Dev | Reader-facing descriptive title. Rendered as the page `<h1>`. |
| `description` | Dev | TOC blurb and meta description |
| `date` | Dev/Prod | Set to the go-live date at the flip |
| `book`, `chapter` | Dev | `chapter` is required, no default |
| `passageRef` | Dev | e.g. `"1:1–3"` with the typographic en-dash. Rendered as *John 1:1–3* |
| `sectionNumber` | Dev | Routing/order only; never reader-facing. Required, no default |
| `verseStart`, `verseEnd` | Dev | Ordering aids; optional |
| `sectionType` | Dev | Required; one of `unit-landing`, `text-critical`, `framing`, `exegesis`, `synthesis`, `theology`, `engagement`, `pastoral` |
| `greekEpigraph` | Dev | Optional polytonic epigraph; rendered under the title |
| `diagram` | Dev | Optional; single object or a **list** (up to two). See *Diagrams* below |
| `license` | Dev | `CC-BY-4.0` |
| `hasLecture` | Dev | Defaults true; drives the "Watch the paired lecture" link |
| `passageComplete` | Dev/Prod | **Unit-landing only.** Dev added the field (default `false`); Production flips it to `true` in the commit that publishes the passage's last pair, retiring the "More to come" line. Ignored on section files. |
| `draft` | Dev/Prod | `true` while staging; flipped at go-live |

The only fields Production touches are `draft` and — on the landing, at passage close — `passageComplete`. Placement of any diagram is production-owned, but it is done in the **body** (a marker), not by editing the frontmatter — see *Diagrams*.

### What goes in the body — Production-owned

The body is the rendered Brief prose, and **only** the prose (plus any diagram marker):

- **Start at `##`.** Never a top-level `#`. The template renders the title as the page `<h1>` from frontmatter; a body `#` produces a doubled title. The body's first heading is the section's first sub-head at `##`.
- **Do not restate in the body:** the passage-reference line, the Greek epigraph, a "watch the lecture" link, or the lecture video. The template renders all four from frontmatter and the lecture pairing. (Quoting the *full* passage text as scholarly content within the prose is fine — that is different from the one-line ref the template prints.)
- **Footnotes** use standard Markdown footnote syntax; they render at section-end in print. Restore any footnotes a text export flattened before publishing.
- **Greek** is inline polytonic; the site font renders it. No special markup.
- **Section cross-references** in the prose (§4, §5.1, …) are fine — they are the Commentary's own structure, not routing numbers, and read correctly to the reader.

### Diagrams

**Placement is production-owned, and it is done with a placeholder marker in the body** — the John 1:1–3 mechanism, now the standard for every page. The frontmatter `diagram` field (Development-owned) supplies the metadata; *where* the figure appears is set by a `<!-- diagram -->` marker you put in the prose, at the point in the argument where the figure belongs.

```yaml
diagram:
  src: ./jn1-1-3-architectural-orientation.svg   # co-located next to this .md
  alt: "Full scholarly-descriptive alt text."
  caption: "Caption rendered under the figure."
  position: anchor
```

In the body, on its own line, at the spot the figure should land:

```
<!-- diagram -->
```

- **One marker per diagram.** The field may be a single object or a **list of up to two**. For two diagrams, put two markers, each on its own line, in the **same order as the list** — the first marker takes the first diagram.
- **A marker must exist for every declared diagram.** `position: anchor` with no marker fails the build (deliberate — a declared figure never silently vanishes). Development seeds the marker when it wires the diagram; you move it to the right point as you place the prose.
- **Co-locate the `.svg`** in the same folder as the `.md`, referenced with a `./` path. The SVG must exist when the field is present, or the build fails.
- **Never hand-roll a `<figure>` or `<img>` in the body.** Raw HTML skips the diagram component — wrong classes, no palette/font inheritance — and ignores the marker entirely, so it renders wherever it was pasted and out of the Visual Register. If you find one pasted in, delete it and put a `<!-- diagram -->` marker where you want the figure.
- `position: top` / `bottom` still work (render outside the prose, before/after the body) but marker placement is the standard.

**The marker arrives in the authored body; there is no conversion step.** Commentary Production places the `<!-- diagram -->` marker itself, on its own line, in the Markdown body it delivers, so the marker reaches the stub verbatim. The seam is governed by `_Methods/diagram-handoff-contract.md` in the corpus repo, not restated here. *(Until 5 November 2026 this paragraph described converting a visible `[[DIAGRAM: name]]` sentinel into the marker at the paste. The contract retired that sentinel on 10 August 2026, and the runbook was not conformed at the time.)*

The unit landing renders diagrams the same way — the marker injects the figure in-body via the diagram plugin, independent of the landing template.

### The landing

The unit landing (`index.md`) works like any section, with three differences, all handled by the template — nothing extra in the file:

- **Lecture 1 is linked, as every lecture is.** The template finds the lecture whose `sectionRef` points at the landing and shows a plain "Watch the lecture" link under the title, to the lecture's episode page on the lecture site (see *The lecture site and its podcast feed*). No embed markup in the file.
- The body is the §1–§3 front-matter prose (Introduction, Framework, Sources / Method), plus the architectural-orientation diagram's `<!-- diagram -->` marker where you want the figure.

---

## Half two — the lecture

### Before you start

Have these in hand:

- The lecture **uploaded to Bunny Stream** (library `672956`), encoded, with its **16:9 title-slide thumbnail** set in Bunny.
- The video's **GUID** — the long hex string, e.g. `6f660192-a6f4-4c7d-8c7d-f6297f881f19`.

The Bunny library ID is global (already in `src/lib/site.ts`); you never set it per lecture. The thumbnail lives in Bunny and is pulled by the player automatically — it is **not** referenced in the site files.

### The frontmatter

| Field | Required | What it is |
| --- | --- | --- |
| `title` | yes | Public lecture title, form `Lecture N — [descriptor]` |
| `description` | no | One-line gloss |
| `date` | yes | Publication date, `YYYY-MM-DD` |
| `sectionRef` | yes | The **ID of the Commentary section this lecture teaches** (see below) |
| `bunnyVideoId` | yes | The **bare GUID** — see the rule below |
| `duration` | no | `MM:SS` or `HH:MM:SS`; rendered if present |
| `audioUrl` | no | **Not set on new stubs** (no audio player); kept as data where it already stands — see below |
| `license` | yes | `CC-BY-4.0` |
| `draft` | yes | `true` while staging, `false` to go live |

### The two edits that put a video live

1. **`bunnyVideoId`** — paste the **bare GUID only**:

   ```yaml
   bunnyVideoId: "6f660192-a6f4-4c7d-8c7d-f6297f881f19"
   ```

   Not the player URL, not the embed URL, not `player.mediadelivery.net/...` — just the hex string. The site builds the full embed URL around it.

2. **`draft`** — flip to `false`.

### The lecture site and its podcast feed

**secnt.org has no lecture pages** (Release B of `Methodology/Web Dev Ask — The site refocused on the written record.md` in the corpus repo). Each commentary page with a published lecture carries one plain text link, "Watch the lecture", to that lecture's episode page on the lecture site, and each old `/commentary/…/lecture/` address redirects there permanently. The redirect list is written at every build from the collections (`src/pages/[redirects].ts`), so a new lecture needs nothing beyond its flip.

The same flip also publishes the lecture on the lecture site, `podcast.secnt.org`, and in its video podcast feed (`/feed.xml`). That site is a second build of this repository, made by its own Cloudflare Pages project (`secnt-podcast`, build command `npm run build:podcast`). It reads the same lecture files, so there is nothing more to edit.

Each episode's file is the video's **720p MP4** on Bunny, so **the video must have finished encoding, with MP4 Fallback on, before the flip.** The lecture-site build checks every published lecture's MP4 and **fails, naming the lecture, if one is missing**. secnt.org still publishes, because it is a separate build. The lecture site keeps its last good version until the MP4 exists and the build is retried.

**The feed's browser page.** Opened in a web browser, `/feed.xml` shows a readable page rather than raw code: the show's title and description, the line "Search for SECNT Lectures in Apple Podcasts or Pocket Casts.", and the episode list. The stylesheet `podcast/public/feed.xsl` draws that page, and podcast apps ignore it. The title, description and episodes come from the feed itself, so they never need editing there. **The "Search for …" line is written in three places: `podcast/public/feed.xsl`, the show page `podcast/pages/index.astro`, and secnt.org's home page `src/pages/index.astro`, whose lecture block also shows the show's title and description (since Release D, 14 November 2026). Change all three together.** By the Editor's ruling of 13 November 2026, neither page shows the feed's address. A browser that no longer applies stylesheets to XML simply shows the raw feed, which does no harm.

### `audioUrl` — not set: the lecture site has no audio player

**From 16 November 2026 (corpus Production Pair Loop Rev 43, the Editor's rulings "1-2 as recommended"): the voice track is not published.** A new lecture stub takes **no `audioUrl`**, and the mp3 is not uploaded to `audio.secnt.org`; it is made for the master and kept in the corpus only. On a **re-produced** lecture, the mp3 is not re-uploaded and the CDN is not purged, and an `audioUrl` already on the stub is left as it stands, as data. The re-publication commit carries `bunnyVideoId`, `duration` and `revised` only. The practice began at Jn 1:14–18 pair 12, whose stubs carry no `audioUrl`.

*The rule this replaces, kept as the record:* Set at the flip, with the other lecture fields, once the voice track has been uploaded unchanged to Bunny Storage (`secnt-audio`) in its cycle's folder. **Copy the address from the pair's Build** (its artifact-name block); never derive it from the page slug. The path is the corpus cycle folder plus the voice track's committed file name, and it is case-sensitive:

```yaml
audioUrl: "https://audio.secnt.org/Jn1_6-13/Jn1_613_Lecture_18.mp3"
```

**Nothing displays it at present.** The listen player and the "Listen to the lecture" line left with secnt.org's lecture pages (Release B), and the lecture site has no audio player (the Editor's ruling 9 of 12 November 2026). The value is still set at the flip and stands as data. The build refuses a value that is not a full `https` URL.

### `sectionRef` — make it match exactly

`sectionRef` is the ID of the Commentary section the lecture pairs with: the file path under `commentary/` with no leading slash and no `.md`:

- Section file `commentary/john/1-1-to-3/01-the-text.md` → `sectionRef: john/1-1-to-3/01-the-text`
- For **Lecture 1**, the section is the unit landing: `sectionRef: john/1-1-to-3`

If `sectionRef` doesn't match a real section ID, the build fails (deliberate — it catches a mistyped pairing before it ships). The section page's "Watch the lecture" link and the lecture's back-link are both generated from this one field.

---

## Going live

A pair goes live in one commit that flips both files. Preview first, then commit and push.

### Preview before you flip

Draft content is hidden from a normal build but visible in dev and in a drafts-shown build.

- Local dev (shows all drafts):

  ```powershell
  npm run dev
  ```

- Drafts-shown production build — PowerShell sets the env var differently than bash:

  ```powershell
  $env:SECNT_SHOW_DRAFTS = "1"; npm run build
  Remove-Item Env:\SECNT_SHOW_DRAFTS   # clear it afterward
  ```

A plain `npm run build` shows only non-draft content — exactly what production will serve.

### Commit and push

Git is the source of truth; Cloudflare Pages rebuilds production whenever `main` changes. Who commits, and how the commit reaches `main`, are set by the corpus conventions (corpus `CLAUDE.md`: the commit ruling and the *Cloud sessions* rules), not by this runbook. A local session commits on `main`, and the push that publishes is made only on Ron's authorization. A cloud session commits on its own `claude/…` branch, opens a pull request into `main`, and merges it, and the merge publishes. The shape of the local commit:

```powershell
git pull
git add src/content/commentary/john/1-1-to-3/NN-slug.md src/content/lectures/john/1-1-to-3/NN-slug.md
# if this is the last pair, also stage the landing with passageComplete flipped:
# git add src/content/commentary/john/1-1-to-3/index.md
git commit -m "Publish §… — <descriptor> (section + lecture)" -m "Authorized by: GATE 4, <cycle> — <the instrument, e.g. ARB 2.6 / IPC-10 §7>. Lane: Commentary Production."
# the push that publishes is made only on Ron's authorization; a cloud session opens and merges a PR instead
```

Cloudflare rebuilds automatically. `draft: false` content goes live; `draft: true` content is held back.

**Name the authority in the commit.** Publication is the most consequential commit in the system — it is the moment a reading becomes public and citable — so it is the one that most needs to be traceable back to what authorized it. The second `-m` becomes a separate paragraph in the message; keep the subject line as it is. This follows the corpus convention in `CLAUDE.md` (Claude writes the commit message, adopted 12 Aug 2026, and since the Editor's ruling of 30 Aug 2026 also performs the commit): the session supplies the whole message, GATE line included, and the commit carries it at the flip.

---

## Dates and revision disclosure

*(Added 16 August 2026 on the Editor's rulings; successor text for the Publication & Revision Dates standard of 13 June 2026, which `src/components/PageDates.astro` cites and which survives in no repo — a retired Drive-era document. Confirmed as the standard's successor by the Editor, 17 August 2026; this section is now the standard of record.)*

- **`date` is the go-live date, set on both stubs in the publish commit** (Editor's ruling, 9 August 2026, restated here). It renders at the page foot as **"Published {date}"** — the label is *Published*, not *First published* (conformed 16 August 2026, matching the print citation).
- **A re-publication resets `date`.** A withdrawn pair returning to the site takes the **new** go-live date on both stubs, in the flip commit, and carries **no `revised` line** — the corrections are inside the fresh publication.
- **A correction to a live page sets `revised`.** Any pass that changes a live page's rendered content adds or updates `revised: YYYY-MM-DD` to that pass's date **in the same commit** as the correction. The page foot then reads "Published {date} · Revised {revised}". Repeated corrections advance `revised` to the latest pass; the fuller history is git's.
- **A metadata-only correction does not set `revised`** *(Editor's ruling, 25 August 2026; refines the bullet above)*. `revised` is itself a reader-facing claim — it renders at the page foot, and a reader who sees it reasonably infers that the page's argument or wording moved. So it is set for a change to **what the reader sees on that page**: the body prose, its footnotes, its figures and their captions. It is **not** set for a correction confined to frontmatter that renders somewhere else or not visibly — `description` is the type case, feeding the HTML meta description and the unit landing's TOC blurb but appearing nowhere on the section page itself. Setting `revised` for such a pass tells the reader something *less* true than leaving it alone: it announces a revision that, on the page in front of them, did not happen. Git history remains the full record either way. Where one pass touches both, `revised` follows the body change. **Occasion:** the 25 August 2026 sweep that struck Locus numbering from ten Cycle-2 theology stubs' `description` fields (FWI-057) — eight of them live, none of them visibly changed, and eight "Revised" lines would have overstated every one.
- The machine-readable schema.org pair (`datePublished` / `dateModified`) follows from these two fields automatically; nothing extra is set.
- **Each new `revised` date cuts a dated version** *(Release C, 13 November 2026; the Editor's rulings 14, 15 and 22 of 12 November)*. The build reads the Git history and publishes the page exactly as it stood in the commit that set each date at `<page URL>v/<YYYY-MM-DD>/`, with its own PDF, and lists every version under *Versions* on the page. The page as first published is version 1, dated its `date`. Nothing is written or kept by hand: the versions are generated at every build (`src/lib/versions.mjs`). A commit that leaves `revised` unmoved changes the current page only. Articles carry the same `revised` field, with the same meaning, and it cuts their versions the same way.

---

## Creating a new section + lecture pair

When a new pair must be added to the tree — a later cycle, or a section created after the initial scaffold — it is **two steps across two registers**, not one:

1. **Development** creates the stub — frontmatter with a unique `sectionNumber`, `sectionType`, `passageRef`, etc. — and the paired lecture stub with its `sectionRef`. This is a tree change; it keeps numbering and schema coherent and routes through Development.
2. **Production** then fills the body and publishes the pair, per this runbook.

Do not author a section file from scratch on the Production side. The frontmatter is Development's to set so that `sectionNumber`, the slug, and the section count stay consistent with the rest of the tree.

---

## Checklist (per pair)

**Section**
- [ ] Prose pasted **under** the existing frontmatter; frontmatter untouched
- [ ] Body starts at `##` — no top-level `#`
- [ ] No passage-ref line, Greek epigraph, lecture link, or video embed written by hand in the body
- [ ] Footnotes present and rendering; Greek rendering
- [ ] Diagram(s), if any: `diagram` field with `position: anchor` and the `.svg` co-located; one `<!-- diagram -->` marker per diagram in the body, in frontmatter list order, placed where the figure belongs — **no body `<figure>` or `<img>`**

**Lecture**
- [ ] Video uploaded to Bunny, encoded, 16:9 title-slide thumbnail set
- [ ] `bunnyVideoId` = bare GUID (no URL)
- [ ] Video finished encoding in Bunny (its 720p MP4 exists), so the lecture-site build passes
- [ ] **No `audioUrl`** on a new stub, and none changed on a re-published one (Loop Rev 43: no audio player; the mp3 is not uploaded)
- [ ] `sectionRef` matches the section's ID exactly
- [ ] `title` in `Lecture N — [descriptor]` form

**Going live**
- [ ] Previewed with `npm run dev` (or the drafts-shown build)
- [ ] `draft: false` and `date` set on **both** files, in one commit
- [ ] If this is the **first** pair: the volume (`john.md`) and unit landing (`index.md`) are also `draft: false`
- [ ] If this is the **last** pair: `passageComplete: true` set on the unit-landing `index.md` in the same commit
- [ ] Committed and on `main` (pushed on Ron's authorization, or the cloud session's PR merged); Cloudflare rebuild succeeded (green in the Pages dashboard)
- [ ] The `secnt-podcast` build succeeded too (green in the Pages dashboard)
- [ ] Opened the live page: title shows once, passage ref and epigraph render, video plays, back-link/embed resolves; any diagram renders once, at its marker, in place; on the unit landing, the `More to come` line is present (or correctly gone, if this was the last pair)
