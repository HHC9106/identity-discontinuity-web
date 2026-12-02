# Progress: Performance, Flicker and Cleanup

**Updated:** 2026-12-01 · **Branch:** `test/creator-review-5218` @ `fc1fec7` (plus this doc) · **Live site:** `main` @ `39d076c` (unchanged by this work)

Companion docs: [CLEANUP_PLAN.md](CLEANUP_PLAN.md) (phased cleanup), [CARD_THEMES.md](CARD_THEMES.md) (19 card themes), [QC.md](QC.md) (content and layout QC).

## 1. Hosting state

- GitHub Pages publishes from **`main`** (`.github/workflows/pages.yml`, push to `main`). `develop-framework` no longer deploys.
- `main` also builds the test branch into `/test/`. That step is **non-blocking** (`continue-on-error`), so a broken test branch can never stop `main` from publishing.
- Pushing to `test/creator-review-5218` runs `test-preview.yml`, which rebuilds root from `main` plus `/test/` from the branch. The root page stays byte-identical to `main`.
- `main` docs: only the public `README.md` and the font license. Internal docs live on the test branch.
- **Not yet merged to `main`:** the three test-branch commits below. The user chose to finish step 2 first, then merge everything together.

## 2. Done on the test branch

| Commit | What | Effect |
| --- | --- | --- |
| `7c72284` | The Opening camera runs on the archive images' CSS animation clock. The network stays mounted across chapter entries (no `{#key}` rebuild; entrance animations replayed via `getAnimations()`). | The Opening zoom no longer starts while images are still showing. Chapter-entry flicker is gone (confirmed by user). |
| `6d0da3b` | QC tooling (`scripts/qc/`), `CARD_THEMES.md`, `verify-original-network` reads `ID_2024_REF_DIR`. | Baseline and compare gate. |
| `fc1fec7` | The camera keeps the layer transform after each pan (no `viewBox` swap). Evidence images and the card font are preloaded. The scroll hint is set before first paint via `{@attach}` + ResizeObserver + footer attributes. The card has its own compositing layer (`will-change: transform`). The letterbox matches the artwork (black at the ending). | Lines no longer drop out at the end of pans; the card is complete on its first frame; no frame on wide windows. User: "有比較好". |

Verification for these: the reduced-motion walkthrough (desktop and landscape) is pixel and style identical to the original apart from the intended letterbox. Network SVG attributes are identical, ignoring attribute order and empty `class=""` / `style=""`.

Known intended or accepted differences:
- Preloaded photo scans are downscaled slightly differently (not visible at normal size).
- Landscape Ch3 "1900" card: it fits its text almost exactly and now settles **without** the scroll hint (before: hint shown, 30px scroll). Needs a real-phone check.

Later on 2026-12-01 (test branch, not yet on `main`):
- **Focus rings:** arrow-key, tap and click navigation no longer show the focus outline or the accent box on the next button; Tab brings them back. No grey tap highlight on iPhone.
- **Phone ending:** iPhone Safari crashed during the full-screen fade at the end. On phones the ending card now appears once the last 2050 line is drawn, and the drawn network stays as the final look (as in reduced motion). The ending buttons get a dark text shadow. Desktop is unchanged.

**Merged to `main` on 2026-12-01** (`8d926ab`, live). `main` = test branch `2215060` site code; internal docs stay on the test branch. The phone ending is now **static** (final 2050 network at once, card after 500ms) because iPhone Safari still crashed with the animated lines. Not yet confirmed on a real iPhone.

**Chrome/Safari flicker fix (2026-12-01, test branch, local commit, not pushed, not on `main`):**
- **What the user saw:** during camera moves, every other frame the **whole page** went blank (background colour only), in Chrome **and Safari** on the MacBook Retina screen. Firefox fine. Found only in the user's own macOS screen recording (Cmd+Shift+5); frames extracted with a small Swift AVAssetReader script (no ffmpeg/cv2 here). **Chrome's CDP screencast never shows these frames**, so `screencast-walk.mjs` cannot judge this kind of flicker.
- **Cause:** while the camera moved, the page layer was repainted every frame: the pan was a transform on an SVG `<g>` (not compositable), and network fades (line opacity, group/label transitions) overlapped the moves. Late repaints were shown as empty frames (tile engines: Chrome, Safari).
- **Tested by the user with local URL switches (now removed):** glow off, clip, `viewBox` camera: partly better. GPU-layer camera: better. GPU camera + **no fades: no flicker**. Holding fades until after moves or finishing them at move start: still a little flicker (mass fades right after the move still repaint).
- **Fix (user decisions):** (1) the pan is a CSS transform on an HTML wrapper `.camera-layer` around the `<svg>`, `will-change: transform` only while moving (desktop/landscape; iPhone keeps the `viewBox` path); (2) **no transitions** on network `line/path/g/text/circle/rect` (drawn animations stay); (3) **no glow**: halo lines and the `#diffuse-halo` blur removed; (4) Ch1 **Mixed Black** lines width 4.7, opacity ×1.4 capped at .75 (translucent so overlaps blend); **Black** thin (1.25), opacity at least .4; (5) Ch2 colour-change pulse softer (peak .72, colour glow halved); (6) Ch2 1930 card: **Next waits 3s** until the Indian naming line animation finishes (button and arrow key).
- **Ending (user: still flickered, too many lines):** imagined 2050 lines 64 → **40** (desktop and phones; briefly 24); no blur glow (wide faint line under a thin line, one dash animation each, no clip-path); desktop drawing starts 1.2s after the ending camera, 0.15s apart, 0.9s each (about 6 drawing at once instead of about 30; last line done at about 7.95s, before the 8.15s fade). With 24 lines at 0.2s/1.2s, native Chrome over the first 7.6s of the ending: 897 frames vs 483 on the live site (full 120 Hz vs about 64).
- Still moving during camera moves by design: Ch3 island arcs drawing in.
- **iPhone still crashed in the ending** (user, `/test/`, landscape, before the ending card, i.e. within 0.5s of the ending start). Phone-only changes: the ending camera jumps to the 2050 view (no animated `viewBox` zoom), no CSS/SVG filters anywhere in the network, no faint Ch3 island trace in the ending (a 14%-opacity group of blurred arcs). **Confirmed fixed by the user on the iPhone (landscape), 2026-12-02.**
- `scripts/qc/perf/walk-check.mjs <chromium|webkit|firefox>` (env `QC_DEVICE="iPhone 15"` for a landscape phone): whole-story walk with errors, the 1930 lock, ending lines, frame stats. WebKit, Firefox 159 and phone emulation all pass (one harmless WebKit `ResizeObserver loop` warning, existing code).

**Next session, start here:**
1. All on `/test/` (pushed). User: flicker fixed (Chrome, Safari), iPhone ending no longer crashes. Next: merge `test/creator-review-5218` → `main` **only when the user says so** (keep internal docs off `main`).
2. Confirm the static phone ending on the user's iPhone.
3. Then the remaining items below (close button D2, hints C, design D, cleanup E).

## 3. What we learned (root causes)

1. **Headless Chrome is misleading for visual problems.** With no GPU it rasterises on the CPU, so tile-redraw "flicker" appears even on the live build. Judge flicker only with a **real-GPU, headful** screencast (`QC_HEADFUL=1`, see §6). Headless is fine for DOM, style and timing logic.
2. **Opening zoom too early:** the camera used `performance.now()` and `setTimeout`, but the images and lines use CSS animations that start after the startup freeze (up to about 10s headless). The clocks drifted about 4.5s apart. Fix: derive the camera clock from the portrait image's animation `currentTime`.
3. **Chapter-entry flicker:** `{#key chapterVisualKey}` destroyed and rebuilt about 900 SVG elements on every chapter entry. It was not the main JS cost, but it made the lines vanish and redraw.
4. **End-of-pan flicker:** switching from the layer transform back to `viewBox` makes the browser discard every network tile and redraw them; with glow filters that redraw is slow and visible. Keeping the transform avoids discarding tiles.
5. **Card flash (Ch1 → first card):** three separate causes.
   - The card was drawn **twice**: the scroll hint was added one frame late, because Svelte `use:` actions run after the first paint.
   - The document scans decoded after the first paint.
   - The network's glow redraw (about 280 lines dim when the card opens) blanked the card's background.
6. **Glow filters are not the JavaScript cost.** With `?diagnosticFilters=off` the freezes barely change. They are expensive to *draw*, which matters for flicker, not for freezes.
7. **`:has()` rules are a minor factor.** Removing all of them cut the card-open freeze only about 10–25%.
8. **Things that did not help (reverted):**
   - Computing per-line state in one plain pass (`computeEdgeViews`): it runs only 2–3 times per transition.
   - Batching the scroll measurement to `requestAnimationFrame`: it delayed the hint a frame and **caused** a flicker.
10. **Check the browser's CPU architecture before timing anything.** Chrome launched from the x86-64 project Node runs under Rosetta and is about 6–20× slower. Use `scripts/qc/perf/chrome-arm64.sh` via `QC_CHROME` (see §4 A).
9. **Svelte CSS pruning:** selectors on attributes set from JavaScript (`data-has-overflow`) are dropped as "unused" unless wrapped in `:global(...)`.

## 4. Remaining to do (priority order)

### A. Freeze when an evidence card opens (main remaining issue)

**Decision (user, 2026-12-01):** first pin down the forced layout and the slow card creation (steps 1–2), then the runes rewrite (step 3). Merge to `main` only after all of A is done (option B).

#### A1–A2 results (2026-12-01): the earlier numbers were inflated by a measurement error
- **The test Chrome was running under Rosetta.** The project's Node (`node_modules/.bin/node`) is x86-64. macOS starts child processes with the parent's architecture, so every Chrome launched by the QC scripts was the x86-64 build, translated. Benchmark: JS loop **177ms vs 29ms native**, DOM build **179ms vs 8ms native**. Every freeze in the table below was measured that way. The user's own Chrome runs natively (checked).
  - Fix for tooling: `QC_CHROME=scripts/qc/perf/chrome-arm64.sh` launches native Chrome (supported by `frames.mjs` and `gpu-trace-card.mjs`). **Use it for every timing measurement from now on.**
- **Native Chrome, this M4 Pro, worst frame per phase** (`perf/frames.mjs`):

  | Moment | Unthrottled | 4× CPU slowdown |
  | --- | --- | --- |
  | Opening | 392ms (one hitch) | 20ms |
  | Ch1 entry | 444ms (one hitch) | 75ms |
  | Ch1 pan start | 4 frames of 50–109ms | 40ms |
  | **Card opens (Ch1 → card 1)** | **28ms, smooth** | 46ms |
  | Ch1 → Ch2 continue | 144ms | 69ms |
  | Ch2 entry | 103ms | 66ms |
  | Ch2 camera / 1930 card | 33ms / 26ms | 40ms / 18ms |

  The large one-off hitches vary between runs (the throttled run was smoother than the unthrottled one), so they look like cold-start costs (first compile, font, GPU shader setup), not steady work.
- **What the (Rosetta) traces still taught us, valid in proportion:**
  - No meaningful forced layout: the only forced layout is about 5ms (the card's scroll-hint `ResizeObserver`). The big layout is the normal frame layout.
  - Each camera transform change marks all ~900 SVG elements "SVG changed", but that costs only 1–6ms (measured). Not a problem.
  - `.narrative-stage { container-type: size }` makes the card's style resolution run inside layout (326 style resolutions there). Normal, not extra work.
  - `:has()` rules make DOM insertion of the card slower (about 40% of insertion time). Minor.
  - Card images are small (17KB and 57KB) and preloaded; not a factor. Warming the card fonts beforehand did not help.
  - Of the JS, about half is creating the card (`evidenceBlock`) and half `NetworkStage` effects (legacy `deep_read_state`), as before.
- **Consequence for the plan:** on native desktop Chrome the card-open freeze is gone. The runes rewrite (step 3) would only matter on much slower devices. **Next:** confirm where the user still sees stutter (which browser, which device), measure there or with native Chrome plus a 4–6× slowdown, and target the chapter-entry and pan-start hitches first. Decide on the runes rewrite after that.

Old measurement (Rosetta, kept for reference): Ch1 → card 1 was one task of **about 0.95–1.3s**.

| Part | Time | Where |
| --- | --- | --- |
| JavaScript | ~570–740ms | about half creating the card (`NarrativeStage` evidence branch, `evidenceBlock`, `create_fragment_from_html`); about half `NetworkStage` effects (the root `<svg>` class/attribute effect, per-line effects, legacy `deep_read_state`) |
| Layout | ~250–400ms | partly forced; source not yet identified |
| Paint + commit | ~170ms | |

Next steps:
1. Trace with layout invalidation stack traces (`disabled-by-default-devtools.timeline.invalidationTracking`) to find what forces layout.
2. Find why creating the card takes about 280ms. Suspects: `ArchiveArtifact` builds its `<dialog>` with the full-size image eagerly; template HTML parsing.
3. Then **step 2: rewrite `NetworkStage` in Svelte 5 runes** (41 `export let`, 41 `$:`). Expected to cut the network share (up to about 0.4s). Care points:
   - Side-effect `$:` statements must use `$effect.pre` with explicit `untrack` (`moveCamera`, `runOpeningCamera`/`stopOpeningCamera`, `watchOpeningHandoff`, `replayNetworkEntrance`, `clear()` on interaction disable, `selectedCategoryId` reset).
   - `svg` and `cameraWorld` (`bind:this`) must be `$state`.
   - No parent `bind:` props.
4. Verify every step with the gate (§6). The freeze is judged by a GPU trace before and after.

### B. Other transitions the user reported
- **Ch2 → 1930 Mexican line transition stutters.** Same family as A; re-check after A.
- **Ch4 entry looked like a glitch rather than a move to 1990.** Improved by the no-rebuild change; still needs re-checking by eye.
- **Ch3 Next has small stutters** (flicker is gone).

### C. Hints for interaction: **deferred to a later round (user, 2026-12-01)**
Built once in `74e7d65` (instruction line, 4s-idle demonstration via a `demoActive` prop on `NetworkStage`, Explore Full Network description), then removed in the next commits at the user's request ("that's next time problem"). The user reported Ch2 flicker right after; the likely cause was the demonstration, which dims every other line and redraws the glow. If it is rebuilt: highlight the one line only, without dimming the rest or opening the panel, and re-check Ch2 on the real GPU. On phones the ending description overlapped the held 2050 network, so leave it out there.

Original plan, for reference:
Chapters 1–3, before moving on (lines can already be hovered and clicked). **Approved: options 1 and 2 only** (user correction, 2026-12-01):
1. **Instruction line** under the chapter question, in the existing caption style: "Hover a line to see its census year · click to read its context" ("Tap a line…" on touch screens).
   - It appears once the chapter's card sequence is finished and the network is free to explore.
   - It fades after the visitor's first interaction.
   - It is **remembered** (e.g. `localStorage`) so it doesn't repeat on every chapter.
2. **Gentle demonstration**, together with 1. If there's no interaction for a few seconds, one relevant line briefly shows its **existing** hover highlight and label (e.g. Mexican–1930 in Ch2), then returns to rest. No new visual language.
3. ~~Cue on the next-chapter arrow ("or explore the lines first" label).~~ **Not wanted: do not build.** The next-chapter arrow stays as it is.

Ending (plan, details to confirm when building): make "Explore Full Network" the clear primary action with a one-line description (e.g. "Every category and year, 1790–2020 · hover or tap any line"), and show the same instruction line inside explore mode.

Still to settle when building:
- the demonstration line for Ch1 and Ch3;
- the idle delay (a few seconds);
- whether the "remembered" state also covers the ending's explore mode;
- final wording for the ending description.

### D. Design track (needs approval per item)
- Two-theme card system: 5 colour deviations in [CARD_THEMES.md](CARD_THEMES.md) (Wong cards' warm variant, card 1.1 and 2.1/2.3 captions).
- Panel geometry differs by chapter (desktop and portrait); title scale 22/30/32px. See `QC.md` A2, B1, F2.
- Ch3 island label overlap ("Other Pacific" / "Hawaii"): **left as is by the user for now**.
- Content nuance: Lange "described" vs "the caption describes" (QC.md).

### D2. Close (×) button on the category/line focus panel (user report 2026-12-01; do after A)
Button: `.clear-network-focus` ([src/style.css](src/style.css) line 45, markup in `NetworkStage.svelte` `focusPanel` snippet).
- The × is **not centred** in the circle. It's a text glyph (`font: 20px/1 Helvetica Neue`) in a 32px grid, so the font's metrics push it off centre. Fix: draw the × as two CSS/SVG strokes (or an inline SVG) so it is centred exactly.
- The **circle outline is too faint** (`1px solid #596161` on `#111315`). Raise the contrast (e.g. the panel's text grey or the category colour), keeping the quiet style.
- The button **sits too far from the card**: it floats right in a panel up to 740px wide (410px / 45% in explore mode), so it can end up far from the text. Place it at the panel's top-right corner, close to the card content, so it clearly belongs to the card.
- Check desktop, landscape phone and portrait, plus the 24px minimum touch target. Run the gate afterwards (the change is intended, so expect pixel diffs only on panel steps).

### E. Cleanup plan
`CLEANUP_PLAN.md` phases 1–5 are not started. Phase 0 is done (tooling and baseline). Do them after A, using the same gate.

### F. Merge
When A is done and reviewed on `/test/`: merge `test/creator-review-5218` → `main`. `main` deleted the internal `.md` files, so keep them deleted during the merge (`git rm` on conflict).

## 5. Environment notes (this machine)

- **Node:** the system Node is 18; the project needs 22. Use `node_modules/.bin/node` (from the `node` devDependency). `node_modules/.bin/vite` uses the system Node and fails, so run `node_modules/.bin/node node_modules/vite/bin/vite.js …`.
- **Missing native build packages:** the lockfile lacks the Intel-Mac native packages. After `npm ci`, run `npm i --no-save @rollup/rollup-darwin-x64@4.68.3 @esbuild/darwin-x64@0.28.2 playwright-core`, all in **one** command (installing separately removes the others). `--no-save` keeps `package.json` and the lockfile unchanged.
- **Browser:** QC scripts use the installed Google Chrome (`channel: 'chrome'`). Playwright's video recording needs an ffmpeg that isn't installed, so use the CDP screencast scripts instead.
- **Private reference:** `ID_2024_REF_DIR="/Users/haoche/Documents/Project/2026 ID web/identity-discontinuity-web/2024 ref"` enables `verify-original-network.mjs`.
- **Local preview:** `node_modules/.bin/node node_modules/vite/bin/vite.js build && … vite.js preview --host 127.0.0.1 --port 4199` → <http://127.0.0.1:4199/identity-discontinuity-web/>.

## 6. Tooling (`scripts/qc/`)

| Script | Use |
| --- | --- |
| `capture.mjs --out DIR [--viewports desktop,land,port] [--motion reduced,animated]` | Walkthrough of all 19 cards. Writes screenshots, `styles.json`, `network.json` (every SVG attribute) and `motion.json` (timer and animation fingerprints). Runs sequentially. |
| `compare.mjs BASE CAND [--pixel-tolerance 0.002]` | Gate: styles, pixels, network attributes (order-insensitive), motion fingerprint. Exit 1 on difference. |
| `themes.mjs DIR/<viewport>-reduced` | Light/Dark card theme report. |
| `perf/screencast-ch1.mjs OUTDIR [URL]` | Frame-by-frame screencast of Ch1 → card 1 with event log (camera, `viewBox`, card insert, phase). Use `QC_HEADFUL=1` for the real GPU. |
| `perf/gpu-trace-card.mjs OUT.json [nohas]` + `perf/longtask.py OUT.json label` | Real-GPU trace of the card-open moment; breakdown of the longest task. |
| `perf/opening-timeline.mjs URL [headful]` | Opening: image opacity vs camera scale over time. |
| `perf/panel-mutations.mjs` | DOM mutations inside the card after it opens. |
| `perf/contact-sheet.mjs DIR OUT.png [cols]` | Contact sheet of extracted frames. |
| `perf/frames.mjs [URL]` | Worst frame and long-frame counts per chapter:phase (Opening → Ch1 cards → Ch2 first card). Env `QC_CHROME`, `QC_THROTTLE`. |
| `perf/screencast-walk.mjs OUTDIR [URL] [lastChapter]` | Screencast + event log of the walk through all cards. Env `QC_NATIVE=1` (real window, Retina), `QC_CSS`. Does **not** show the blank-frame flicker (see §2). |
| `perf/camera-frames.mjs [URL]` | Page frame times per chapter:phase, Ch1 → Ch2. |
| `perf/chrome-arm64.sh` | Launches native arm64 Chrome; pass as `QC_CHROME`. **Always use it for timing.** |

The baseline captures and screencasts from this session live in the session scratchpad and are not committed. Regenerate them from the commit before a change when needed.
