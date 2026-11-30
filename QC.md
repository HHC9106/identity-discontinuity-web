# QC — Content vs. Sources

**Date:** 2026-11-30 · **Branch:** `test/creator-review-5218` @ `395f3de` (re-checked after pull)

**Scope:** text the site actually renders: `src/data/editorialPreview.ts`, rendered fields of `src/data/evidenceFrames.ts` and `src/data/archiveAssets.ts`, `src/data/censusYearContext.ts`, `processCopy` and static strings in `src/components/*.svelte`. Fields that are never displayed (`verifiedClaim`, `chapterCopy.*.evidence/question/archiveFragment`) and the older `.md` files were not used as references.

**Result:** no fabricated historical material found. One source-credit error, one factual error, three wording issues.

**Status (re-checked at `452c3bc`):** items 1–5 below are fixed in `ced8845`, `6a8ba9b`, `ef9f585` and `452c3bc`. The two LOC items are now confirmed by a reviewer (see below).

## Needs fixing

| # | Where | Issue | Source evidence | Suggested fix |
| --- | --- | --- | --- | --- |
| 1 | `src/data/evidenceFrames.ts:154`, overridden at 211–227; rendered at `NarrativeStage.svelte:870` | Both NARA petition frames (`hawaiian-petition-1897`, `hawaiian-womens-petition-1897`) inherit the old `textCredit` "Hui Aloha Aina petition collection, University of Hawaii at Manoa Library; digital copy courtesy Bishop Museum Archives…". The image shown is the NARA/DocsTeach reproduction, and the rights text below says the assessment does *not* cover UHM/Bishop scans. | DocsTeach item, NAID 595390 | Reset `textCredit` in the petition override (e.g. to the NARA credit, or `undefined` since `asset.credit` already renders). |
| 2 | `src/data/editorialPreview.ts:7` | "His identification photograph appears **again** in a 1904 immigration affidavit." The 1904 photo (NAID 296479) is a different photograph from the 1894 one (NAID 2641490): different age, clothing and pose. | Both local WebPs compared | "A new identification photograph accompanies a 1904 immigration affidavit…" |

## Wording looser than the source

| # | Where | Issue | Source wording | Suggested fix |
| --- | --- | --- | --- | --- |
| 3 | `editorialPreview.ts:10`; `censusYearContext.ts:27` | "unless another **specified** racial classification applied" | 1940 §454: "Mexicans are to be regarded as white unless definitely of Indian or other **nonwhite** race." | "…unless they were definitely of Indian or another nonwhite race." |
| 4 | `editorialPreview.ts:17` | Implies every signer was a League member. | Sheet no. 138: "native Hawaiian women … who are members of the Women's Hawaiian Patriotic League … **and other women who are in sympathy with the said League**". Signers include Portuguese surnames (Machado, Bettencourt). | "Members of the League and women in sympathy with it…" |
| 5 | `NarrativeStage.svelte:583, 662, 727` vs `narrative.ts:84` | Chapter 1 heading is hard-coded as "Nationality and Color" in three places; the title in navigation and buttons is "Nationality vs Color". | — | Pick one: change `chapterCopy.chapter1.title`, or drop the three overrides. |

## Verified against sources

- **1920 instructions §§120–121** (B / Mu; Hin for Hindu): match.
- **1930 instructions §§150–155** (Neg combines Black and Mulatto; Mex rule; Indian columns 19–20 replace parents' birthplace): match.
- **1930 test schedule:** "Test Schedule — To be Filled out by Applicant for Appointment as Census Enumerator" matches the "test schedule" copy.
- **1940 §§453–454:** matches except #3.
- **1950 §§114–120:** "American Indian (Ind)" and "Asiatic Indians": match.
- **1970 Q13b:** origin or descent, 5% sample; race asked separately on page 2: match.
- **1980 Q7:** "Mexican, Mexican-Amer., Chicano"; Q4 race; "Asian Indian" and "Indian (Amer.)": match.
- **1990 E-2:** "Fill ONE circle for the race each person considers himself/herself to be": match.
- **2000 Q7/Q8:** "Mark one or more races": match.
- **Ryan Graham quote:** verbatim in the GPO transcript (Serial No. 105-57, May 22, 1997); Project RACE affiliation correct.
- **McDougall paraphrase:** faithful (NAACP Washington Bureau; caution about data effects on civil-rights enforcement).
- **Liliʻuokalani letter (RG 233), Dec 19, 1898:** protests the U.S. "assertion of ownership … of the so-called Hawaiian Crown Lands" and asks to "restore to me this property". Matches the copy.
- **1897 petition:** "more than 21,000 native Hawaiians" (DocsTeach); NAID 595390; page 2 is the Women's Hawaiian Patriotic League sheet no. 138, dated Sept. 11, 1897.
- **Wong Kim Ark:** Departure Statement 11/5/1894 (RG 21, NAID 2641490); denied reentry 1895; affidavit 5/19/1904 (RG 85, NAID 296479); 169 U.S. 649 (1898).
- **Island Areas** (Census Bureau page): American Samoa and Guam 1920; CNMI 1970; USVI 1917, then a territory-government census 1930, then the Bureau 1940.
- **`censusYearContext` 1820/1860/1890/1900/1910/1960** against Census Bureau year pages and the MREAD history page: match, including 1860 Chinese on the California form only, 1910 first "Other", and 1960 Alaska/Hawaii-only categories.

## LOC items (confirmed by reviewer)

This audit could not read loc.gov: automated requests return 403, and direct browser visits may hit a security check. A reviewer has since confirmed both items against the official LOC catalog records:

- **Lange, LCCN 2017759630** ([record](https://www.loc.gov/item/2017759630/)): the title is taken from the caption card, and the record mentions City Hall and the Union Railroad station. This matches the site copy.
- **Liliʻuokalani portrait, LCCN 2017658685** ([record](https://www.loc.gov/item/2017658685/)): the date is catalogued as `[ca. 1891]`. This matches the site's "ca. 1891".

**Remaining nuance (Low):** the site says Lange "described" the area. The record supports the caption-card wording but does not establish whether Lange wrote the card herself. A neutral alternative is "the photograph's caption describes…".

---

# QC — Layout, Hierarchy & Visual System

**Date:** 2026-11-30 · **Audited build:** local production build of `test/creator-review-5218` @ `452c3bc`

**Version caveat:** the branch has since moved to `61920f1` ("Animate mobile 2050 branches once per pair", `src/style.css`). That commit changes mobile 2050 animation CSS, which this audit did not exercise. Re-measure the mobile ending (F5, C4) on the current build before acting on those items.

**Method:** production build (`npm run build` + `vite preview`), headless Chrome with reduced motion, stepping through every chapter and all 19 evidence frames. Font sizes are **browser-computed values** (`getComputedStyle`), not CSS rules. Viewports: desktop 1440×900, mobile landscape 844×390, mobile portrait 390×844 (47–48 captures each). No site code was changed; the audit scripts live outside the repo.

**Scope note:** this audit only documents. It does not propose touching motion or camera scripts. Most suggested fixes are CSS or template-level, but not all:
- Some visible wording lives in data files: B4/B5 captions and status text (`archiveAssets.ts`, `evidenceAssociations.ts`, `evidenceFrames.ts`) and D3 (`NarrativeStage.svelte` copy).
- C2 (island label overlap) may require changing layout coordinates in the network data or `layout.ts`, not just CSS.

**What this audit is not:**
- It ran with **reduced motion** only. It is a layout and typography audit, not a full-motion or real-device crash or performance test.
- Headless Chrome emulated phone viewports; no physical devices were used.

**Measurement vs. judgement:** every number in this report is measured. Whether a measured difference is a defect is a design call. Items marked **(design call)** may be intentional, because the cards serve different purposes, and should be reviewed chapter by chapter against design intent rather than unified wholesale.

Severity: **High** = visible on every pass or breaks the reading hierarchy · **Med** = noticeable inconsistency · **Low** = polish.

## Layout status (re-checked on a rebuilt preview)

- **Fixed:** B4/B5/D3 internal wording removed from visible copy (captions, McDougall note, orientation prompt, Ch2 photo note, rights text, page description). E: all source links and the image-detail trigger now have a 24px minimum target. The dialog Close button is 32px. Re-measured on desktop and mobile landscape: 0 controls under 24px, 0 console errors.
- **Fixed by another agent:** C3, island note moved clear of the evidence panel (`7a4c488`).
- **Still open:** C2, the Ch3 island labels ("Other Pacific" / "Hawaii") still overlap. This may need layout coordinates changed.

## Fix priority

Suggested order. Start with the measured, low-risk items, which do not touch motion:

1. **A1 / F1:** 11px evidence body text in Ch3–4 (desktop and portrait).
2. **F5 / C4:** the mobile ending card covers "An imagined future, not a Census record". Re-check on `61920f1` first.
3. **C1:** the Ch1 "Evidence + Sources" button collides with the category label row.

Then A2 (title scale), B4/B5 (process wording visible), and E (touch targets).

Large-scale unification of card size and colour (B1, B3, D1, D2) needs a chapter-by-chapter design review first.

## A. Typography: same role, different computed size

### A1 (High) Evidence body text changes size by chapter on desktop

The body text has one role (`.evidence-narrative`, the main reading paragraph), but its computed size differs per chapter at 1440×900:

| Chapter / frame | Computed | Rule that wins |
| --- | --- | --- |
| Ch1 institutional and Wong frames | Source Serif 4, **13px** / 19.5 | `.chapter-one-annotation .evidence-copy p` (`NarrativeStage.svelte:1045`; family overridden by `p.evidence-narrative`) |
| Ch2, all 5 frames | Source Serif 4, **15px** / 21 | `.chapter-two-reading p` (`:1087`) |
| Ch3 and Ch4, all frames | Source Serif 4, **11px** / 15.95 | `.evidence-copy p { font: 11px/1.45 … }` (`:1120`) |
| Ch4 McDougall note | **12px**, line-height `normal` | `.reading-note` (`font-size: 12px`, no line-height) |

On mobile landscape the same role is 15px everywhere except Ch2 (14px, `:1174`). So desktop, the largest screen, has the smallest body text (11px) in Ch3–4. That is under a comfortable reading size, and the shifts are visible when paging Ch2 → Ch3.

### A2 (High) Evidence frame title: four sizes and some frames have none

| Where | Element | Computed (desktop) |
| --- | --- | --- |
| Ch1 institutional | `h2.documentary-summary` | Georgia 22px / 25.3 |
| Ch1 Wong frames | `h2.documentary-summary` | Georgia **30.24px** (`clamp(21px, 2.1vw, 33px)`, `:1068`) |
| Ch2 | `.chapter-two-reading h2` | Georgia **32px** / 35.84 (`:1086`); wraps to 2 lines ("1930 · Mexican appears as a / race") |
| Ch3 / Ch4 text frames | `p.documentary-summary` | Georgia 22px / **33px** (line-height 1.5 on a title, `:1112`) |
| Ch3 / Ch4 image frames (portrait, petitions, 1990, 2000) | — | **no title at all**: the panel goes eyebrow → section label → image |

Ch3–4 titles are also `<p>`, while Ch1–2 use `<h2>` (`NarrativeStage.svelte:831` switches the tag only for Ch1). So the heading outline differs per chapter as well.

On mobile landscape the titles converge at 22px, but line-heights still differ (25.3 / 24.64 / 26.4).

### A3 (Med) Chapter question heading: same role, different tag and size

- Ch1/Ch2 live caption: `h2`, desktop **30.75px**, mobile 16.56px.
- Ch3 title: `h1`, desktop **29.17px**, mobile 17.35px (`.chapter-three-title h1` / `.chapter-three-settled h1`, `NarrativeStage.svelte:913, 917`).
- Ch4 on entry: `h1`.

This is one visual role with two tags and three size formulas. All are visible on the chapter handoff screens.

### A4 (Med) Button and link text: five treatments

| Control | Computed |
| --- | --- |
| Evidence nav (Back / Next), ending actions, Evidence + Sources | 13px / 500 |
| Motion choice buttons | 13px / **400** |
| Opening Replay / Motion Options | **14px / 400** |
| Image, Source + Rights trigger | **12px / 400** |
| Archive dialog footer (Open original source, Close) | **11px / 400** |
| Source and Reproduction summary | 14px / **300** (desktop), 13px / 300 (mobile) |
| Ending: Read Sources & Method / Replay the Work | 13px and **14px** in the same group (mobile landscape) |

The `summary` toggle at weight 300 is lighter than the 13px/400 text it reveals, which inverts the hierarchy.

### A5 (Low) Ending credits mix sizes

`.ending-honor p` renders at 13px for the title and 12px for the names (desktop), or 11px and 10px (mobile landscape). 10px is below a readable minimum on a phone.

### A6 (Low) Orientation prompt body is 10px

`.orientation-prompt p` (`:1018`) is 10px.

## B. Panels and pop-up cards: no shared card system

### B1 (High; extent is a design call) The evidence panel changes geometry per chapter (desktop)

The same panel (`.located-evidence`) at 1440×900:

| Chapter | x, y | Width × height | Padding | Background / border |
| --- | --- | --- | --- | --- |
| Ch1 institutional | 965, 142 | 432 × 616 | 16 / 18 | paper `#e9e2d2`, 2px left border |
| Ch1 Wong | 965, 142 | 432 × 616 | 16 / 18 | dark `#26221e`, left border `#b69269` |
| Ch2 (most frames) | 893, 126 | **504** × 672 | 15 / 20 | dark, 1px left border |
| Ch2 Lange frame | **792**, 126 | **605** × 672 | 15 / 20 | panel widens by 100px between frames 1 and 2, then back |
| Ch3 | 1022, 142 | **360** × 583 | **12** | dark |
| Ch4 | 950, **191** | 432 × 583 | 12 | dark |

Paging Next therefore moves the left edge, top edge and padding of the reading column. On mobile landscape the panel is a fixed 410 × 374 at (422, 8) for all frames, so the fix is to bring desktop to a single token set.

The Ch1 paper colour versus the dark panel is plausibly intentional (institutional versus lived perspective), but if so it is not applied consistently: Ch2–4 institutional frames are dark.

### B2 (Med) Ch3 fixed-height panel leaves large empty space

The Ch3 text frames (1900 census, island scope, 1898 letter) fill about 40% of a 583px panel. The Source and Reproduction toggle floats mid-panel and the nav sits at the bottom with an empty band between them (desktop frame 26).

### B3 (design call) Pop-up and overlay cards use unrelated styles

| Card | Background | Border | Padding | Title |
| --- | --- | --- | --- | --- |
| Archive detail dialog | `rgb(17,21,22)` | 1px all sides `rgb(89,97,94)` | 30 | Georgia 30px |
| Evidence panel | `rgb(38,34,30)` or paper | left border only | 12–20 | 22–32px (see A2) |
| Ending card | `rgba(23,26,25,.93)` | left border | 24 / 28 | Georgia 40px |
| Opening question card | `rgba(17,19,21,.93)`-type scrim | none | 19.5 / 32 | Georgia 19.5px |
| Motion choice | full-screen, no card | — | 24 | Georgia 38px |
| Orientation prompt | full-screen | — | — | Georgia 28px |

That gives four background tones and three border treatments. These cards serve different purposes (modal image detail, reading panel, closing statement, entry gate), so some difference is expected. Decide which differences are deliberate before unifying anything.

### B4 (Med) Image placement inside the panel is inconsistent

- Wong departure detail is inset (image x 1001–1361 inside a 984–1379 column) while the other images are full column width.
- "Image, Source + Rights" sits on the caption line (Ch2, Ch4) but drops to its own line under the caption (Ch3 portrait).
- The Ch3 portrait figcaption reads "LOC portrait / political context, not Census evidence · ca. 1891". That is process or qualification wording surfaced as a visible caption (the `detailLabel`). Other captions are plain descriptive titles.

### B5 (Med) Ch4 McDougall reading note exposes process wording in the main body

The aside renders the `textStatus` "Documentary typesetting of an attributed summary; not an image reproduction or a blanket public-domain claim…" in the visible body at 12px Helvetica, next to a 12px Source Serif paragraph. Elsewhere this kind of text lives inside the collapsed Source and Reproduction panel. Two fonts at the same size and with `line-height: normal` also make the aside look unstyled.

### B6 (Low) Template differences between Ch2 and the other chapters

Ch2 frames use `chapterTwoEvidence`: they have a Georgia 15px subtitle (`.chapter-two-scope`) and **no** "From the document / Historical context" association line. All other chapters show the association line and no subtitle. The two templates present the same information at different levels.

## C. Overlap and clipping

### C1 (High) Ch1 handoff: "Evidence + Sources" collides with the category label row

On the Ch1 chapter screen the three-line question pushes the Evidence + Sources button down to y≈213 on desktop, touching the category labels (y≈229, White / Chin. / Japan). On mobile landscape it sits directly on the label row. Ch3 (two-line question) is clear, so the button position depends on question length.

### C2 (Med) Ch3 island labels overlap

"Other Pacific" and "Hawaii" labels overlap at the top-right of the island arc cluster (desktop frames 26–37 and the Ch3 handoff). "American Samoa" also crowds the arc endpoints.

### C3 (Med) Ch3 annotation is clipped behind the evidence panel

"Island–Category links · See Sources & Method" is partly hidden behind the panel at desktop frame 30 (the portrait frame). Only "s · See So" shows at the right edge.

### C4 (Med) Ending card covers the network and leaves Ch3 residue visible

On the ending screen the card covers the left third of the category row. Faint Ch3 island labels and the "Island–Category links" annotation are still visible at low opacity behind the ending (desktop y≈160).

### C5 (Low) Network lines cut at a hard horizontal edge

Desktop Ch3 frame 30: the purple lines end abruptly at y≈855 instead of reaching the year axis or fading out.

## D. Responsive behaviour between desktop and mobile

### D1 (design call) The primary action changes style by breakpoint

The Next / Next: Ending button is plain text with a chevron on desktop and a filled cream block on mobile landscape.

### D2 (Med) The next-chapter control is labelled only on mobile

On mobile landscape the right-edge chevron shows "02 Origin vs Descent". On desktop the same control is a bare chevron, and its label appears only on hover or focus.

### D3 (Low) User-facing "study" wording on mobile

The orientation prompt kicker says "LANDSCAPE-FIRST MOBILE STUDY", which reads as internal process language to a visitor.

## E. Touch targets

These measured controls fall under 24px tall (WCAG 2.5.8 minimum target size). Everything else is 44px or larger.

- "Image, Source + Rights" 126×18
- "Open source record" 117×15
- "1950 Census Form P1" 120×14
- "Read the hearing record" 129×14
- Source list links in the panels (20px tall)
- Archive dialog "Close" 28×26 (passes 24 but is much smaller than the 44px nav buttons)

## F. Mobile portrait (390×844)

### F1 (High) Same body-size split as desktop

`.evidence-narrative` computes to 13px (Ch1), 15px (Ch2) and **11px** (Ch3–4) in portrait, the same pattern as A1. On a 390px phone, 11px is too small to read.

### F2 (High) Two different panel patterns in one session

- Ch1–2: a full-bleed bottom sheet at (0, 354), 390 × 490, no side margin.
- Ch3–4: an inset floating card at (20, 354), 351 × 363, with a gold left border.

Paging from Ch2 into Ch3 switches from sheet to card, and the panel loses 127px of height.

### F3 (Med) Ch3–4 title line-height 1.5

The Ch3–4 frame title (`p.documentary-summary`) is 22px / 33px, while the Ch1–2 titles are 21–22px / 23.5–25.3px.

### F4 (Med) Doubled divider above "Scroll to read" in Ch3

Two horizontal rules sit about 18px apart above the scroll hint (frame 27, "1900 / The frame moves").

### F5 (Med) The ending card covers the "imagined future" label

"An imagined future, not a Census record" sits at the top right and is partly hidden behind the ending card's title. That label is the qualifier that keeps the speculative branches from reading as data, so it should stay readable.

### F6 (Low) Continue in Portrait

The orientation prompt appears after the motion choice. A visitor who chose "Continue in Portrait" gets the layouts in F2.

## Consistent (no action)

- Eyebrow (`.selected-edge-note`) is 12px/400 in every frame on every viewport.
- Perspective label is 15px/300 on desktop and 13px/300 on mobile, consistent within each viewport.
- Evidence count is 11px everywhere; evidence nav buttons are 13px/500 everywhere.
- Source panel body is 13px/400 everywhere.
- All cards use square corners (radius 0).
- No console errors in any run.
