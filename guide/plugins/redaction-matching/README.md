# Redaction Matching — `redaction_matching`

Select a redaction box in Recto and open **Name matching**. The plugin
uses existing boxes from the reader or Add Box. It compares the text
you supply and entries from enabled lists with the available space.

1. Check **How this width is found**. A bar's black rectangle may extend
   beyond the text. Even an exact width can fit several names.
2. Choose lists under **Names**. Use **Format** and **Filter** to control
   which spellings the plugin tries. With no selection you edit defaults.
3. Compare the offsets and [pixel verdicts](#page-pixel-verdicts).
   Use ℹ to inspect the source entry. A pin records your choice.
   Even a single fit can be wrong if the true name is absent.

See [the panel](#the-panel) for controls and [Two bars, one name](#two-bars-one-name)
for names split across a line break.

To change what gets measured, see [Names and filters](#choose-names-and-filters)
and [Formats](#formats). To check a measurement, see [Widths](#widths)
and [Which names fit](#which-names-fit). For maintenance, see
[the source repository](#where-it-is-developed).

## The panel

With no selection the panel summarizes the document, groups bars by
grade and links to each page. A typewriter may establish only a
character count. A justified paragraph can supply a missing endpoint.
Select a bar and open **How this width is found**. The panel remembers
whether you leave it open.

| Grade | What you can conclude |
|---|---|
| Exact | Both ends are measured. Several spellings can have the same width. |
| Likely | Two OCR anchors depend on spacing, a partial word or another assumption. |
| Width unknown | At most one end is fixed. Listed names can fit under the black without matching a known width. |
| Estimated | The measurement relies on raster or manually placed edges. |
| Not measured | No usable measurement. Check the reason before changing the list. |

Green edges come from letters, amber from ink, blue from paragraph
limits and red from unresolved gaps. Hover over the width for the face.
Check **Fits** for the allowed range in each direction.

The panel shows up to 12 fits. Choose **Show all** or expand near
misses. Click a name to pin it and click again to release it.
`]` starts with the first reading and `[` with the last when no
label is shown. A pin never changes rank, tolerance or fit count.

Hover over ℹ for the width, offset, pixel result, source details and
any paired bar. The card lists up to three matching entries and counts
the rest. Follow source links in a new tab. Click, tap or press Enter
to keep the card open. Only keyboard activation moves focus into the
card. Escape closes it and returns focus to ℹ from inside the card.
Clicking ℹ again or clicking outside, hiding the panel or scrolling
the reading away also closes it.

A page click opens the panel and scrolls the bar into view on release
so the page cannot shift during a drag. A tool that owns page clicks
takes precedence. Selecting from another panel preserves that panel.
Drag the left edge to resize or double-click to reset. Below 769 px
drag the top of the bottom sheet. The browser remembers visibility
(`recto.nameMatching.open`, initially open), but size resets.

## Choose names and filters

**Names** applies document-wide. People (`names.json`) and Your names
start enabled. Businesses (`contacts-businesses.json`) starts off.
Check the counts for available middle names, genders and addresses
before relying on a field.

- Type to compare with the selected bar even without an enabled list.
  Enter or **Add** saves the entry and enables Your names. Shift+Enter
  adds a line. Paste one entry per line or separate with commas.
  Every comma splits. The last word is the surname, earlier words
  form the given name. One word stands alone. Text containing `@`
  stays literal.
- The eye hides matching source entries and their other spellings
  on all bars, including duplicates. **Show again** restores them.
  Hiding a typed name removes it from Your names.
- **Filter** applies to one bar. Starts with and Ends with ignore
  case and follow the formatted order. A refiner can supply or clear
  visible letters until you type or clear that field yourself.
  All gender groups start enabled. Keep **Not recorded** to include
  typed names, literal strings and most people.

## Formats

A new bar takes the defaults unless its context suggests formats.
Manual choices on the bar or defaults always win. **Apply to all bars**
copies formats and spelling options to existing and future bars.
Filters stay local. All aliases are enabled initially so the matcher
can try spellings other than the first.

| Part | Writes |
| --- | --- |
| `{First}` `{Middle}` `{Last}` | the names as the list spells them |
| `{F}` `{M}` `{L}` | their initials |
| `{Nick}` | the nickname |
| `{Title}` `{Suffix}` | the list's `prefix` and `suffix` |
| `{Mr}` | *Mr* for an entry recorded as a man |
| `{Ms}` `{Mrs}` `{Miss}` | *Ms*, *Mrs*, *Miss* for an entry recorded as a woman |
| `{Email}` `{User}` `{Domain}` | an address, the part before its @, the part after it |

Use `{Last}` for list spelling, `{LAST}` for capitals and `{last}` for
lowercase. Initials default to capitals. `{f}` gives lowercase.
A missing first or last name drops its separator. A lone name cannot
become just an initial. Other required parts must exist. The matcher
skips variants that would duplicate a middle name already in a spelling.

| Pattern | Result |
|---|---|
| `{First}[ {M}.] {Last}` | With and without the middle initial when available. Optional groups can nest. |
| `{First\|F.} {Last}` | Full given name or initial with a full stop. |
| `{LAST}, {First}` | Uppercase surname first. A business supplies only the surname field. |

Type separators literally. Escape special characters with a backslash
(`\[`, `\{`, `\|`, `\\`). A pattern with more than 32 variants is refused.
Split it into several formats. Combine multiple formats.
Text panel **Letter case** applies last. **As typed** leaves the
format in control. Merge identical final readings while keeping all
sources. Pairs merge only when both halves match.

### The pill editor

Click a pill to change its part, case or punctuation. Blue means name,
violet title, green address and grey literal text. `␣` marks spaces.
Use **+ or another part** for alternatives. Tick **Optional** to put a dashed
frame around a pill. **?** makes the framed part required again. The palette inserts parts in their usual
positions and makes uncommon parts optional beside other parts.

Use arrows or drag to a caret. Drop on a part to swap while leaving
separators in place. Drag text or a group to move it as a unit.
Removing a part removes its following separator or the preceding one
at the end. Clear a separator to remove it immediately. Escape leaves
it empty. **Type a pattern** updates pills after each valid edit.
An invalid edit leaves the last valid pattern active. Check up to
three examples and the filtered total. Over 20,000 readings can be slow.

### Formats from the bar's place

`settleField` checks visible context again before measuring unless
`nameSettings.own` records a choice. Prefer reader text. Exclude
characters centred under bars and separate words across covered
stretches. Omit overlapping spans without character positions.
Recount surnames when lists, lines or bars change.

| The bar stands | Formats on | Listed, off |
| --- | --- | --- |
| between `<` and `>`, after `mailto:`, before an `@` | `{Email}` | `{User}` |
| in quotes in a header line (`From: "■"`) | `{First} {Last}`, `{Last}, {First}[ {M}.]` | `{Email}`, `{First} {M}. {Last}` |
| … and is as wide as the address in the bar behind it | `{Email}` | the two above |
| in quotes, in a header with such a pair on another line | `{First} {Last}`, `{Last}, {First}[ {M}.]`, `{Email}` | `{First} {M}. {Last}` |
| in a header line before `<` or `[` | `{First} {Last}` | `{Last}, {First}`, `{Email}` |
| elsewhere in a header line | `{First} {Last}`, `{Last}, {First}[ {M}.]` | `{Email}` |
| after Mr., Mrs., Ms., Miss, Dr., Prof. | `{Last}`, `{First} {Last}` | |
| after Dear, Hi, Hello, Hey | `{First}`, `{First} {Last}` | `{Title} {Last}` |
| in an all-capitals heading (`PART I – ■`, `ITEM 3 – ■`) | `{FIRST} {LAST}`, `{First} {Last}` | `{FIRST} {M}. {LAST}`, `{LAST}` |
| in running text, where the document writes people by their last name alone (`surnameHabit`) | `{Last}`, `{First} {Last}` | |
| in running text, where at least three bars are narrow and they account for at least half the measured bars in running text | `{Last}`, `{First} {Last}` | `{First}` |
| in other running text, where the bar itself is narrow | `{Last}`, `{First}`, `{First} {Last}` | |
| elsewhere in running text | the defaults | |

- Headings need five visible capitals or four and a digit. Lowercase
  or a colon immediately before the bar rules one out.
- Mailers can repeat an address in quotes. Exact bars within 0.3 px
  in width must both fit that address. Another such pair on a nearby
  header line allows both names and addresses.
- Count narrow bars only between exact anchors in running text,
  excluding pairs and bars with a field format. The cutoff is below
  3.5 em or 4.5 em in capitals because few full names are that short.
- Surname use takes precedence when a qualifying surname occurs alone
  at least three times and standalone occurrences total at least
  twice the ordinary full names. Use `{LAST}` in inferred formats
  after at least three mixed-first, uppercase-last examples at twice
  the ordinary spelling frequency.

## Widths

Use image pixels. Detected bars inherit their line's style. Add Box
uses the nearest span. The matcher measures names in this order.

1. If `pdfMeasureWidths` returns a result, use the PDF font alone.
   One missing glyph leaves the whole name without a width. The
   `lacking` field counts these names. Trying another font or dropping
   a character could make a name appear to fit.
2. Otherwise `Shaping.widths` uses the selected family, style, size,
   case, kerning and space settings. Disable ligatures because they
   can shorten a name. Browser `getBBox()` can measure a fallback
   face while loading.
3. When available, `ocrMeasureWidths` replaces HarfBuzz widths with
   page measurements. Font builds can share outlines but differ in
   advance (tol0 `docs/LAWS.md` §10). Keep a HarfBuzz width for a
   missing glyph only for plain advances. Whole-line layout needs a
   reader result.

Start from the bar font's space and add justification stretch from
the line's own face and style. Recompute on face, size, kerning and
line changes. Preserve explicit space widths and **Font's**.

Check the substitute-face warning and skipped count. A missing glyph,
placeholder or failed placement proves no width. `report:true`
identifies the face and missing characters. `widthError` separates
failure from no fit. Measurements run in batches of 1,500 with visible
bars first.

## Which names fit

Start with **Width tolerance** in the Text panel. A blank control
defaults to 3 px. Zero stays zero. A tighter setting caps the upper
tolerance. Compare widths directly to inclusive endpoints because
subtracting first can round a boundary out of range.

| Evidence | Limit |
|---|---|
| Exact unchanged OCR anchors | 0.3 px for quarter-pixel rounding. With solved uncertainty and a page face use `slack + 0.05` up to 0.3 px. With `widthRule` and a page face but no `slack`, use 0.05 px. |
| Likely (two OCR anchors, at least one estimated) | Use **Width tolerance**. If `widthRule` fixes both ends of the unchanged bar, the grade becomes Exact and the pen limit applies. |
| PDF | Use the positive tolerance measured from visible words. |
| Loose printer spacing without line layout | 0.5 px. |
| Word grid | Use `widthHow.lineLimit` as supplied, typically 0.135 px at 96 dpi (0.10125 pt). With `widthHow.loose` (under 60% of clear lines fit), it is already doubled. Add no padding. |
| One anchor and one detected edge | At most 2 px wider, including at a margin. |

When `widthRule` is set, the reader returns the bar width plus
a signed offset. For the Word grid, the offset comes from the most
displaced visible letter after allowing for outliers. Other rules
scale the offset to the bar's tolerance. Keep the result even without
`lineLimit`. Do not add tracking. `widthHow.readings` covers alternate
spaces, fragments and dashes. `reads` identifies a fit relying on
one of them. Justification applies inside names too.

A shared start or justified end (`far`) can fix the missing side.
An implausible gap (`widthOpenSide`) replaces that anchor with ink
and removes exact status. `widthOpen` explains the missing evidence.
Use the same limit both ways for fixed edges or a manually changed
refinement. Otherwise a narrower name can leave padding, even
without a refiner. Allow the greater of the upper tolerance and
0.4 em padding capped at 10 px. After six exact sides bordering
spaces or a left column, cap padding again at the largest measured
ink padding plus 1.5 px. An open margin has no minimum width.

## Page-pixel verdicts

`ocrTestHypothesis(box,name)` can check visible pixels after a width
change. Rank `consistent` ✓ first, untested names and `no-evidence` –
next, and `contradicted` ✗ last. Within each rank, prefer your own
names on digital pages, then pairs, fits and smaller offsets. Ties
remain possible.
Contradictions stay visible because the test rejected correct names
on 16 of 304 painted bars with edge evidence.

- **Green** means one candidate has support and all other fits
  conflict. **Amber** means uncertainty or a tie. Contradicted names
  are struck through and red when pinned. Pending labels are grey.
  Without a tester use the normal label colour.
- Known scan widths may label the best uncontradicted fit. Unknown
  widths, Word grids and unexplained printer spacing require unique
  pixel support. Align to the known edge. Digital pages, including
  manual bars with embedded text alone, automatically label only
  fitting user entries. A whole typed pair gets priority on both
  bars. Typing one half gives priority only to that single reading.
- A near miss fails the fit test but passes the wider tolerance.
  Only a `consistent` verdict can add it to the fits (dotted offset).
  With whole-line layout and exact pens (`laidIn`), keep it separate.
  Including near misses let names 1.3 px off count as fits. Neither
  of the two misses in 1,643 trials had pixel support.
- If no entries qualify, the panel still lists available near misses
  (`loose = true`), even with whole-line layout or no tester. Only a
  pin can put one of these suggestions on the page. Changing tolerance
  reuses widths and checks newly admitted names.

See the [pixel evidence plan](../redaction-refiner/pixel-evidence-plan.md)
in Recto for the limits of this test.

## Two bars, one name

Require refinement on both bars. Link same-row bars within 0.75 em
only when `blocked` shows no intervening word or punctuation.
Across rows, link an ending bar to a starting bar 0.5–1.8 bar heights
below. A column start counts as open here because a name can wrap.

Split at the space separating given and family names in either order.
Keep titles, initials and punctuation together. A visible comma
prevents splitting `{Last}, {First}`. Typed names split at the last
space. Single names and literal list strings cannot pair.

Try formats and aliases from either bar. Apply both gender filters
and each half's letter filter. Measure each half separately because
the gap between bars is unmeasured. A contradiction on either half
marks the pair `contradicted` but leaves it in the list. Support needs
two `consistent` verdicts. Other combinations give `no-evidence` unless
both halves are untested.

The partner appears grey beside each half. Pin or release both
together. Settings changes refresh both. Moving out of range or
deleting a partner releases the pair. Undo can restore it.

## Where it is developed

This guide belongs to the JavaScript version in the `redaction-matching`
repository. Recto uses the Rust version from `redaction-matching-rust`, which
has a guide of its own. Run `npm run serve`, `npm test` and `npm run smoke`
here to try the JavaScript version in Recto.

### Add a list

Register a JSON array in `NAME_LISTS` in `api.js`. Literal strings
bypass formats. For people use `first` and `last` arrays with primary
spelling first. Businesses use a surname alone.

```json
{ "first": ["Edward", "Jay"], "middle": null, "last": ["Epstein"], "prefix": null,
  "nickname": null, "suffix": null, "gender": null, "email": [],
  "links": { "adress-book": "p17", "wiki": "EdwardEpstein" } }
```

Keep optional fields empty unless supported by the source.
`middle` accepts one or more spellings. `prefix`, `suffix` and
`nickname` take one value each. Record gender only from a clear
individual title, never a couple. Recognize `f`, `female`, `woman`,
`m`, `male` and `man`. Record a middle initial from alternate spellings.
Show incomplete addresses as cut off but exclude them from patterns
because truncated widths mislead. The matcher skips an entry whose `note` begins with `section heading`.

Use the existing `adress-book` spelling for page references and
`wiki` for section anchors (empty uses the first surname).
Other HTTP(S) values become links. Display other content as text
to prevent markup injection.

## How it attaches

Keep `api.js` as one classic script. It loads before the viewer,
fetches lists via `assetURL` and uses `utbState.boxes`. Guard
optional providers. `state.namesData`
and `customCandidates` supply vocabulary. `state.candidates` supplies
default readings. Without refinement use raster bounds.

- `sidepanel:shown` switches panels. `document:source` refreshes
  the overview. `redaction:refined` updates automatic letter filters.
  Cancel old requests on `document:opening` and ignore removed boxes.
- Check page, position and size before accepting results. While
  dragging keep only plain advances. Recompute layout and pixels
  on release, undo and redo.
- Use `utbUndo.capture/commit` for settings or pins alone so undo
  retains newer geometry. Group typing per field, cycling and each
  bulk application. Keep separate measurement timers by bar and
  defaults. Undo after Apply to all restores the existing bars but
  keeps the new defaults for future bars. Lists, defaults and hidden names stay
  outside undo. Refresh on `utbUndo.onChange`.

- Globals Recto calls by name: `createNewRedaction` (Add Box in `text_tool`),
  `calculateWidthsForRedaction`, `calculateAllWidths`, `selectRedaction`,
  `updateAllMatchesView`, `renderCandidates`, `syncNameSettingsUI`. Others it
  exposes: `getBoxMatchInfo`, `getBoxMatches`, `fitRange`,
  `effectiveTolerance`, `linkFor`, `halfStrings`, `scoreMatches`,
  `shownMatch`, `setBoxMatch`, `cycleBoxMatch`, `matchesLetterFilter`,
  `matchesGenderFilter`, `parseNamePattern` (→ `{ tree, variants, error }`),
  `nameFromPattern` (one variant), `namesOfPattern` (all of them),
  `patternOfNameTree`, `makeNames`, `setNameList`, and what the ℹ card says
  of an entry: `nameEntryFull`, `nameEntryAlso`, `nameEntryLinks`.

## Tests

Run `npm test` for page controls, matching, undo and widths. Compare
both local lists in every installed face against Recto's HarfBuzz.
Run `npm run smoke -- --only startup` to check click versus drag,
bold spacing, near-miss pins and pill editing. Recto supplies fonts
and shaping. For removal, drop the plugin, tests, guide and host
index entry. The build discovers removal on reload.
