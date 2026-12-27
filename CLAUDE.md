# CLAUDE.md

## What this is

Recto's `redaction_matching` plugin, developed on its own. It matches candidate names against
redaction bars by **measured width in the bar's own face**, labels each bar with the best
reading, and owns the *Name matching* right panel. Recto (the in-browser PDF editor at `../Recto`)
holds verbatim copies of this repository's three folders and never edits them — this
repository is the only place the plugin changes. The plugin runs only inside Recto, so every
tool here runs against the checkout at `../Recto` (or `RECTO=<path>`).

**The design doc is `guide/plugins/redaction-matching/README.md`** — read it before changing
what fits a bar, how readings rank, or the two-bar pairing.

## Commands

```bash
npm test                  # matcher, undo, generated page and HarfBuzz widths against this working copy
npm run serve             # Recto with this plugin → http://localhost:5051 (.claude/launch.json "recto")
npm run smoke             # Recto's headless Chrome run with this plugin and its local smoke steps
npm run smoke -- --only startup  # bar selection, near-miss pins and pill editing
npm run sync:recto:check  # what differs from Recto's copy; exit 1 if anything does
npm run sync:recto        # copy the three folders into ../Recto — only when asked
node tests/plugins/redaction_matching/matching.test.mjs   # the matcher suite alone
```

`npm run serve` is Recto's own server and build with this folder overlaid on Recto's copy
(`../Recto/tools/serve.mjs --plugin`): the page is exactly Recto's. Edit, reload.

## Layout — the same paths as in Recto

- `web/plugins/redaction_matching/` — the plugin. `plugin.json` (order 40; `api.js` is a
  `scripts_before_viewer` entry), `api.js` (all the logic, one classic script — Recto's
  page test holds the script list to its recording, so no second script),
  `styles.css` (scoped to the panel), `toolbar_button.html` (`#toggle-tools`),
  `sidebar_tools.html` (`#tools-sidebar`, the *Name matching* panel: the selected bar's
  fits, each with an ℹ whose card (`#rm-info-card`) says who the name is, the name field,
  and collapsed Format (the pill editor) / Filter / Names sections — api.js fills them),
  and the name lists, declared in `api.js`'s `NAME_LISTS`: `names.json` (People, ~430 KB
  of `{ first: [...], middle, last: [...], prefix, nickname, suffix, gender, email: [...],
  links: { "adress-book": "p64", wiki } }`, the fields null or empty where the list does
  not say; `adress-book` is spelled so) and `contacts-businesses.json` (Businesses,
  `last`-only entries with a `note` and `links`; off by default). Grep them, never read
  them whole.
- `tests/plugins/redaction_matching/` — `matching.test.mjs` runs `api.js` under Node with the
  host's globals stubbed. `page.test.mjs` checks the generated page and local script.
  `widths.test.mjs` compares the advance table with HarfBuzz for the local lists in every
  installed face. `undo.test.mjs` runs `api.js` on Recto's own `undo.js`.
  `tools/build.mjs` overlays this plugin and exports Recto's `WEB` for
  the shaper, HarfBuzz and fonts. Recto's browser harness loads `smoke.mjs` from this
  checkout when it serves the overlay.
- `guide/plugins/redaction-matching/README.md` — the design doc. Its links to `../README.md`
  and `../redaction-refiner/…` resolve in Recto (`../Recto/guide/plugins/`).
- `tools/` — `recto.mjs` (where Recto is), `build.mjs`, `serve.mjs`, `smoke.mjs`,
  `sync-recto.mjs`. Not synced.

## How it sits in Recto — read this instead of Recto

Script order in the page: core (`hooks.js` → `geometry.js` → `state.js` → `doc-service.js`) →
`scripts_before_viewer` (`webgl_mask`'s, then this `api.js`) → `pdf-viewer.js` →
`ui-events.js` → `app.js` → `scripts_after_app` (every other plugin, `text_tool` last). So at
load time `api.js` sees only the core and its own markup; everything from the other plugins
is resolved at call time, behind guards.

**From the core** (`../Recto/web/core/`): `state` / `els` (`state.js` — the plugin adds its own
fields to both at load; it reads `state.currentPage`, `els.viewerContainer`), `GEO`
(`geometry.js`: `docScale()`, `docPxPerPt()`, `docPtToPx(pt)`), `PDFHooks.on` and
`assetURL(path)` (`hooks.js`; the name lists are fetched through `assetURL`), `goToPage(n)`
(`pdf-viewer.js`).

**From `text_tool`** (`../Recto/web/plugins/text_tool/`), all guarded:
- `unified-text-box.js`: `utbState` (`boxes`, `selectedId`, `editingId`, `getBox(id)`,
  `addBox(box)`), `UnifiedTextBox`, `utbApplyCase` / `utbCaseMode` / `utbCaseValue` (letter
  case: `box.uppercase` is `false | true | 'first' | 'last'`), `utbFindNearestLine`,
  `normUtbFont`.
- `svg-renderer.js`: `renderBox(box)`, `selectBoxInSVG(id)`; bars are `.utb-group[data-id]`.
  `box.labelColor` and `box.labelAlign` are seams it honours when drawing the label.
- `toolbar.js`: `syncToolbarToBox(box)`, `getNaturalSpaceWidth({ fontFamily, sizePt, kerning })`.
- `shaping.js`: `Shaping.widths({ strings, family, bold, italic, size, scale, kerning,
  ligatures, space_width })` → `{ results: [{ width }] }` — HarfBuzz, image px. Never measure
  with the browser (`getBBox`).
- `undo.js`: `utbUndo.capture(boxes, only)` → token, `utbUndo.commit(token, label, key)`,
  `utbUndo.onChange(fn)`. A step without `only` puts back **every** field a box had, so
  whatever the panel changes on a bar goes through `rmStep` / `rmSettingsStep`, whose
  steps are about `matchPick` or `nameSettings` alone. What `widthFields` writes is in
  `undo.js`'s `DERIVED`: a field added there goes into that list too.
- Controls it reads by id, all in text_tool's Text panel: `#tolerance`, `#tt-name-case`
  (its Redaction match section — the letter case applies on top of a bar's format),
  `#kerning` (Pair kerning, a checkbox: the selection's kerning as drawn),
  `#fabric-font-family`, `#fabric-font-size` (the font and size; with nothing selected,
  what new text takes).
- The right side is shared one side panel at a time: the panel emits
  `PDFHooks.emit('sidepanel:shown', { id })` when shown and hides on another panel's
  (`rmSetPanelOpen`); `data-side-panel` on `#tools-sidebar` marks it for the host.

**Box fields.** Reads `type` (`'redaction'`; `'embedded'` spans give a line's
`baseCharPositions` `{ c, x, w }`), `page`, `x y w h` (image px, 96 DPI), `lineId`, `fontFamily`,
`sizePt` (PDF points), `bold`, `italic`, `kerning`, `uppercase`, `letterSpacing`,
`spaceWidth` / `defaultSpaceWidth`, `tolerance`, `refineInfo` and `ink`. `widthFields` records
`widths`, `widthFace`, `widthRule` and `widthHow` (line layout), `widthLoosePens` (printer
spacing), `widthOpen` and `widthOpenSide` (unanchored edges), `widthPitch` (fixed character
advance), `widthError`, `shapedFace` and `unshaped`. Also writes `verdicts`, `matchPick`,
`nameSettings`, `candidates`, `text` / `labelText`, `labelColor`, `labelAlign`, `spaceWidth` /
`defaultSpaceWidth` / `nativeSpaceWidth`.

**Optional providers**, each absent → that feature no-ops:
- `vector_redactions/vector-redactions.js` supplies `pdfMeasureWidths(box, strings)` →
  `{ widths, face, lacking }` or null. When the PDF supplies widths, the matcher uses
  those alone and skips names with characters missing from its font.
- `ocr_tool` (`../Recto/web/plugins/ocr_tool/hypothesis-view.js`): `ocrTestHypothesis(box,
  name)` → `{ verdict: 'consistent' | 'contradicted' | 'no-evidence', … }` (page-pixel
  verdicts), `ocrMeasureWidths(box, strings)` → `{ widths, face, rule, … }` (the page's
  own face or offsets from the whole line). `ocr_tool/document-type.js` supplies
  `ocrDocumentType()` → `{ kind, by, browser }` or null for the document overview.
- `redaction_refiner` (`../Recto/web/plugins/redaction_refiner/redaction-refiner.js`): writes
  `box.refineInfo` (`exact`, `x`, `w`, `left` / `right` with `kind`, `blocked`, `margin`),
  emits `redaction:refined` `{ boxId, remnants }`, reads `state.namesData` /
  `state.customCandidates`.

**Recto calls these by name** (guarded) — keep names and signatures, or change the caller in
Recto in the same piece of work:
- `text_tool/text-tool.js` → `createNewRedaction(page, x, y, w, h, lineId, lineFont,
  lineSizePt, lineStyle)`. The optional `lineStyle` carries `{ bold, italic }` from the span
  nearest the click. Only text_tool defines the Add Box tool's `window.handleManualAddBox`.
- `text_tool/drag-resize.js` → `calculateWidthsForRedaction(id)`, `selectRedaction(id)`,
  `updateAllMatchesView(id)`, `renderCandidates()`, `syncNameSettingsUI()`;
  `text_tool/undo.js` → `updateAllMatchesView(id?)`.
- `calculateAllWidths()` ← `embedded_text_viewer/etv-fetch.js`, `ocr_tool/ocr-tool.js`,
  `redaction_refiner`.

When a seam's behaviour matters, read just that function in Recto (`grep -n` for it), not
the file.

## Rules

- Change the plugin here only; Recto's copies are synced, never edited there. Sync and
  commit only when asked; the sync refuses to overwrite a copy changed in Recto.
- `api.js` has no IIFE: its top-level `function`s are globals, some of them seams (above).
- Reach the host only behind guards (`typeof fn === 'function'`, `typeof Shaping !==
  'undefined'`, `?.` on DOM lookups): the page must work whatever else is installed.
- This is an optional plugin. Recto's core, its baseline plugins (`text_tool`,
  `embedded_text_viewer`, `webgl_mask`) and their docs never name it; a change that needs a
  new seam there is made in Recto, named for what it does.
- Geometry is image px at 96 DPI, type size is `sizePt` in points; convert with `GEO`, never
  with re-derived constants (`0.75`, `4/3`, `133`).
- Use the `.hidden` class for the panel and the ℹ card. The name field accepts pasted
  lists. The selected bar's fits and folded near misses live under `#rm-bar`.
- Keep the design doc current with the code, in the same change. Recto's `guide/ui-map.md`
  lists baseline controls only; this plugin's UI is described in its own doc.
