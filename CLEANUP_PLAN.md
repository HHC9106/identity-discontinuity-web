# Code Cleanup Plan — `test/creator-review-5218`

**Date:** 2026-11-30 · **Baseline:** `ebda448` (same site code as the live `main` @ `fed84df`, plus the `/test/` workflow change)

**Goal:** make the code easier to maintain **without changing what a visitor sees or how anything moves**. Every phase below is behaviour-preserving and must pass the quality gates before the next phase starts. Design changes (the open items in `QC.md`) are a **separate track** and are not part of this cleanup.

## Guardrails

1. **No visual or motion change.** Each phase must reproduce the baseline: identical computed styles and pixel-identical reduced-motion screenshots. Animated captures must also match at fixed timestamps.
2. **Timing values are frozen.** Constants may be renamed and moved, but every millisecond value, easing, delay and stagger stays the same. No animation is shortened, merged or removed to simplify code.
3. **No feature removal.** Chapter flows, Explore mode, the evidence detail layer, reduced-motion handling, keyboard and focus handling, the mobile landscape and portrait layouts, and the `/test/` preview all stay.
4. **Research data stays.** `verifiedClaim`, provenance and rights fields are kept even where they are not rendered, because `scripts/verify-evidence-associations.mjs` and the editorial record depend on them.
5. **Small, separate commits** per phase on the test branch. Review on `/test/` before anything is merged to `main`.

## Current state (measured)

| Area | Finding |
| --- | --- |
| Size | `NarrativeStage.svelte` 1,604 lines (≈547 script, 357 markup, 700 style); `NetworkStage.svelte` 852; `style.css` 609. Bundle: JS 228 KB, CSS 97 KB. |
| CSS override chains | 32 selectors are redefined 3 or more times in `NarrativeStage` (`.ending-caption` 14×, `.evidence-actions` 13×, `.chapter-menu-actions` 12×). The final look depends on source order across 33 `@media` blocks. This is the main source of the per-chapter inconsistencies in `QC.md`. |
| Dead CSS | 17 classes in `style.css` match nothing in the app (e.g. `study-note`, `montage-note`, `readout-*`, `note-one/two/three`, `opening-disclaimer`, `narrative-action`). 5 selectors in `NarrativeStage`'s style target `ArchiveArtifact` internals (scoping risk). |
| Dev-only review view | `App.svelte`'s `?view=review` screen is gated by `import.meta.env.DEV`, but its CSS (wordmark, intro, layout presets, edge index…) still ships in the production CSS. |
| Unused exports | 10, including `extractActiveDrawRecords`, `exhibitionMappingBasis`, `sourceVisibleChapter1CategoryIds` and several types. |
| Unused copy fields | `chapterCopy.*.evidence`, `question`, `archiveLabel`, `archiveFragment` and `archiveAssetId` are defined but never rendered. They are easy to mistake for live copy, as happened during the content QC. |
| Data built by mutation | `evidenceFrames.ts` defines frames, then reorders them with `splice`, overrides fields after the fact (petition, letter, Ryan, McDougall) and inserts the Lange frame. The order and final values are hard to read, which is how the stale petition credit slipped through. |
| Motion timing | 65 numeric literals of 100 or more in the `NarrativeStage` script and 29 in `NetworkStage`, alongside the named constants in `config/narrative.ts`. There are 22 timers in `NarrativeStage` and 12 in `NetworkStage`. |
| Naming | `editorialPreview.ts` holds the production display copy despite its name. |
| Broken check | `scripts/verify-original-network.mjs` needs `2024 ref/pacific-islands-4k.js`, which is not in the repo, so it always fails. |

## Phase 0: Quality baseline (before any code change)

This is the safety net that keeps the cleanup from degrading the work.

- Add the QC capture scripts under `scripts/qc/` (dev-only, outside `src/`). They are the same ones used for `QC.md`.
- Capture on the baseline build at three viewports (1440×900, 844×390, 390×844):
  - **Reduced motion:** a full walkthrough of all chapters, all 19 frames and the source panels, plus a computed-style JSON dump.
  - **Animated:** screenshots at fixed timestamps through each transition: the Opening; chapter entry; the Ch1 red/blue growth; the Ch2 colour shuffle and camera; the Ch3 island arcs; the Ch4 2050 branches; and the ending fade.
- Add a compare script that flags any computed-style difference and any reduced-motion pixel difference (threshold 0). For the animated sequences it reports differences above a small tolerance.
- Fix or skip `verify-original-network.mjs` so the gate suite runs green on a clean checkout.

**Gate for every later phase:** `npm run check`, build, verify scripts, style diff = 0, reduced-motion pixel diff = 0, animated diffs within tolerance, and a manual look at the motion on `/test/` on a real phone.

## Phase 1: Dead code (low risk)

- Remove the 17 dead `style.css` classes. Confirm each by grep and by the zero style diff.
- Remove the 10 unused exports. Keep anything a verify script imports.
- Remove the unused `chapterCopy` fields (`evidence`, `question`, `archiveLabel`, `archiveFragment`, `archiveAssetId`).
- Move the dev review view's CSS into a file imported only in dev, so production CSS shrinks with no visual change.

## Phase 2: Data clarity (low risk, snapshot-tested)

- Rewrite `evidenceFrames.ts` as one declarative, ordered list per chapter: no `splice`, no after-the-fact overrides.
- **Test:** a JSON snapshot of the final `evidenceFrames`, `mcdougallContext` and `mexican1930Context` before and after must be deep-equal.
- Rename `editorialPreview.ts` to `displayCopy.ts`, and update the imports.

## Phase 3: CSS consolidation (medium risk, the most value)

- For each selector redefined many times, collapse the chain into one base rule plus one rule per breakpoint, so that it produces the **same computed values**. The Phase 0 style diff proves it.
- Introduce CSS custom properties for the values already in use: the type sizes (11/12/13/15/22px…), panel colours, panel geometry and accent colours. Use them **with today's values**. This makes later design fixes such as `QC.md` A1 one-line token changes, without performing those fixes here.
- **Two card themes.** Define exactly two token sets, Light and Dark, and make all 19 archive cards (and the image dialog) use them. Remove per-card colour rules such as `.wong-annotation` overrides and the Ch2 instruction-caption colour. Current values and the 5 deviations are recorded in [CARD_THEMES.md](CARD_THEMES.md). Aligning those deviations is the only intended visible change in this phase, it needs approval, and the compare report must show differences only in those elements.
- Move the 5 `NarrativeStage` selectors that reach into `ArchiveArtifact` into `ArchiveArtifact` itself (or into an explicit `:global`), then confirm the specificity is unchanged.

## Phase 4: Motion timing (medium risk)

- Move the inline millisecond literals in `NarrativeStage` and `NetworkStage` into named constants in `config/` next to the existing `narrativeMotion` and `chapterTwoMotion`. Values stay identical.
- Audit every `setTimeout`/`requestAnimationFrame` to confirm it is cleared on destroy and on chapter change. A shared timer helper is optional, but only if it keeps the exact call order.
- **Test:** the animated timestamp captures from Phase 0 must match. Also check the motion manually on `/test/` in both motion modes.

## Phase 5: Component split (higher risk, optional)

Split `NarrativeStage` into smaller components: Evidence panel, Ch2 reading, Ending card, Sources & Method, Orientation prompt.

**Risk:** Svelte scoped CSS changes specificity when markup moves between components, which can silently change the look. Do this only after Phase 3 has simplified the CSS, one component at a time, each behind the full gate. If any step cannot reach a zero diff, stop and keep the monolith; readability is not worth a regression.

## Separate design track (not cleanup; needs your approval per item)

The items in `QC.md`: A1 (11px body), A2 (title scale), B1 (panel geometry), the C2 island label overlap, and F2/F5 (portrait panel and ending). After Phase 3 these become small token or rule changes, but each changes the visible design and should be reviewed chapter by chapter.

## Suggested order and checkpoints

| Step | Risk | Checkpoint |
| --- | --- | --- |
| 0 Baseline | none | You approve the baseline captures |
| 1 Dead code | low | Gate passes; production CSS smaller |
| 2 Data | low | Snapshot deep-equal |
| 3 CSS | medium | Zero style diff; review on `/test/` |
| 4 Motion | medium | Timestamp captures match; real-phone check |
| 5 Split | higher | Optional; stop at the first non-zero diff |

Nothing reaches `main` until you have reviewed `/test/` after each medium-risk phase.
