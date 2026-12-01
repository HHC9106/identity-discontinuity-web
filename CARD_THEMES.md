# Evidence Card Themes: Baseline and Target

**Recorded:** 2026-12-01 · build of `test/creator-review-5218` @ `f24d324` (site code identical to live `main`) · reduced motion · browser-computed values

**Regenerate:** `node scripts/qc/capture.mjs --out <dir> --motion reduced`, then `node scripts/qc/themes.mjs <dir>/<viewport>-reduced`

## Design rule

Every archive card uses one of **exactly two themes, Light or Dark**. Every card in a theme shares the same colours for each role (panel, border, eyebrow, perspective label, title, body, captions, links, buttons, count, dividers). The cleanup (`CLEANUP_PLAN.md`, Phase 3) turns the two themes into two shared token sets; no card may define its own colours.

## The 19 cards

Desktop 1440×900. Panel box is `x, y, width × height` in px. Title and body are font sizes. "—" means the card has no separate title (image cards).

| # | Card | Theme | Panel (desktop) | Title | Body | Colour deviations from its theme |
| --- | --- | --- | --- | --- | --- | --- |
| 1.1 | (Adjusted Category) Mixed Black, 1920–1930 | **Light** | 965, 142, 432 × 616 | 22 | 15 | document captions |
| 1.2 | Chinese, 1930 Census (form) | **Light** | 965, 142, 432 × 616 | — | 15 | — |
| 1.3 | Chinese, 1930 Census (birthplace) | **Light** | 965, 142, 432 × 616 | — | 15 | — |
| 1.4 | Wong Kim Ark, 1894–1895 | **Dark** | 965, 142, 432 × 616 | 30.24 | 15 | caption, Back, count (warm variant) |
| 1.5 | Wong Kim Ark, 1898–1904 | **Dark** | 965, 142, 432 × 616 | 30.24 | 15 | caption, Back, count (warm variant) |
| 2.1 | Mexican, 1930 Census | **Dark** | 893, 126, 504 × 672 | 32 | 15 | document caption |
| 2.2 | Los Angeles, 1936 | **Dark** | 792, 126, **605** × 672 | 32 | 15 | — |
| 2.3 | Mexican, 1940 Census | **Dark** | 893, 126, 504 × 672 | 32 | 15 | document caption |
| 2.4 | Mexican Origin, 1970 Census | **Dark** | 893, 126, 504 × 672 | 32 | 15 | — |
| 2.5 | Mexican Origin, 1980 Census | **Dark** | 893, 126, 504 × 672 | 32 | 15 | — |
| 3.1 | Hawaiʻi, 1900 Census | **Dark** | 1022, 142, 360 × 583 | 22 | 15 | — |
| 3.2 | Island Areas, Census Timelines | **Dark** | 1022, 142, 360 × 583 | 22 | 15 | — |
| 3.3 | Hawaiʻi, Political Context (portrait) | **Dark** | 1022, 142, 360 × 583 | — | 15 | — |
| 3.4 | Hawaiʻi, 1897 Petition | **Dark** | 1022, 142, 360 × 583 | — | 15 | — |
| 3.5 | Hawaiʻi, 1897 Petition (Women's League) | **Dark** | 1022, 142, 360 × 583 | — | 15 | — |
| 3.6 | Hawaiʻi, 1898 Letter | **Dark** | 1022, 142, 360 × 583 | 22 | 15 | — |
| 4.1 | Race Question, 1990 Census | **Dark** | 950, 191, 432 × 583 | — | 15 | — |
| 4.2 | Ryan Graham, 1997 Hearing | **Dark** | 950, 191, 432 × 583 | 22 | 15 | — |
| 4.3 | Race Question, 2000 Census | **Dark** | 950, 191, 432 × 583 | — | 15 | — |

The split is 3 Light cards (Ch1 institutional records) and 16 Dark cards (everything else). Body text is 15px on all 19 cards at all three viewports.

## Theme tokens (current reference values)

The reference is the most common computed value for each role within the theme.

| Role | Light | Dark |
| --- | --- | --- |
| Panel background | `rgb(233, 226, 210)` | `rgb(38, 34, 30)` |
| Panel left border | 2px `rgb(154, 141, 112)` | 1px `rgb(182, 146, 105)` |
| Eyebrow (e.g. "Mexican \| 1930 Census") | `rgb(113, 106, 91)` | `rgb(174, 183, 177)` |
| Perspective label | `rgb(117, 99, 67)` | `rgb(216, 194, 142)` |
| Association line | `rgb(117, 99, 67)` | `rgb(216, 194, 142)` |
| Title | `rgb(41, 39, 31)` | `rgb(246, 234, 215)` |
| Body / quote / subtitle | `rgb(48, 45, 38)` | `rgb(246, 234, 215)` |
| Image caption | `rgb(98, 93, 82)` | `rgb(185, 192, 186)` |
| "Image, Source + Rights" link | `rgb(48, 45, 38)` | `rgb(232, 232, 223)` |
| Source and Reproduction toggle | `rgb(103, 85, 54)` | `rgb(219, 197, 160)` |
| Back button | `rgb(48, 45, 38)` | `rgb(232, 232, 223)` |
| Next button (desktop text) | `rgb(101, 70, 24)` | `rgb(240, 213, 161)` |
| Next button (mobile filled) | text `rgb(33, 30, 22)` on cream | text `rgb(33, 30, 22)` on cream |
| Card count ("2 / 5") | `rgb(85, 79, 67)` | `rgb(145, 154, 155)` |

## Deviations to resolve in Phase 3

These are the only places where a card does not use its theme's colour. Aligning them is a small, intended visible change; it needs your approval and is the one exception to the pixel-identical gate.

| Card(s) | Role | Current | Theme value |
| --- | --- | --- | --- |
| 1.1 | Document image captions | `rgb(79, 71, 57)` | `rgb(98, 93, 82)` |
| 1.4, 1.5 (Wong) | Image caption | `rgb(220, 197, 166)` | `rgb(185, 192, 186)` |
| 1.4, 1.5 (Wong) | Back button | `rgb(246, 234, 215)` | `rgb(232, 232, 223)` |
| 1.4, 1.5 (Wong) | Card count | `rgb(220, 197, 166)` | `rgb(145, 154, 155)` |
| 2.1, 2.3 | Enumerator-instruction captions | `rgb(208, 198, 176)` | `rgb(185, 192, 186)` |

Wong cards 1.4–1.5 currently form a third, warmer dark variant (`.wong-annotation`). Under the two-theme rule they should use the Dark tokens.

**Not a deviation:** on desktop the Next button keeps its accent colour after being clicked (focus state), so the first card of each chapter shows the un-focused colour. That is interaction state, not theme.

## Same theme, different layout (geometry, not colour)

Colours are close to the two-theme rule, but panel geometry still varies by chapter:

- **Desktop:** four panel sizes (Ch1 432 × 616, Ch2 504 × 672 and 605 for Lange, Ch3 360 × 583, Ch4 432 × 583 at y 191). Title sizes are 22, 30.24 and 32px.
- **Mobile landscape** (844×390): one panel for all 19 cards (422, 8, 410 × 374). Titles 22px.
- **Mobile portrait** (390×844): Ch1–2 use a full-width sheet (0, 354, 390 × 490), Ch3–4 an inset card (20, 354, 351 × 363). Titles 21–22px.

These belong to the design track in `CLEANUP_PLAN.md` (one card system across chapters) and are not changed by the behaviour-preserving phases.
