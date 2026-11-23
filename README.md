# Identity Discontinuity 2026

This is the development workspace for an original, research-led interactive artwork. The Artwork View follows Opening → Chapters 1–4 → Ending, with bounded Category–Year exploration and source-linked chapter text. It reuses 161 unique connections extracted from the 2024 script and keeps 48 prior-exhibition White/Black mappings separate; neither the extracted relationships nor their year-level historical equivalence have been independently verified. Chapter 3 preserves five original island anchors and seven unique Island→Category visual links, separately from its 20 normalized straight Category–Year connections; none are independently verified Census claims. `2024 ref/` is read-only source material.

Seven local archival image files are now registered; six distinct images are used in the narrative. The old 1970 race-only page is retained in metadata but no longer substitutes for an origin field. New official derivatives show 1970 origin question 13b, 1980 origin question 7, and 1990 respondent-instructions facsimile E-2. Federal questionnaire reuse is a documented government-work assessment under 17 U.S.C. 101/105; the portrait's LOC record states "No known restrictions on publication." These are not universal legal guarantees. Uncleared historical scans remain excluded; attributed source summaries and one short checked hearing excerpt are used instead. None establish individuals' Census classifications.

## Evidence Narrative

### Institutional And Lived Pairing Pass
Current evidence has 17 reader-controlled frames and 10 registered image files (9 used in the narrative; old race-only 1970 scan retained but unused). No new Census form was added in this pass. Rights sources/actual terms, version scope, credits and blockers are recorded in [ARCHIVE_PERMISSIONS.md](ARCHIVE_PERMISSIONS.md); the table supersedes the older blocked-Lange/petition summaries below.

Creator-approved-in-principle website caption proposal and production checks are recorded in [ARCHIVE_COPY_REVIEW.md](ARCHIVE_COPY_REVIEW.md). Implementation is held for the next consolidated code pass; no frame, image, geometry, animation or interaction changes are included here.

| Chapter | Institutional evidence | Lived / collective / testimony | Actual visuals | Gaps / narrative relation |
| --- | --- | --- | --- | --- |
| 1 | 1930 field and rule/birthplace | Ng Shee named immigration account | Existing1930 form; Ng Shee VISUAL BLOCKED | Visa/photo/map component rights unverified and catalog4856448 unavailable. Family reunification, interrogation and the subject's village knowledge complicate administrative identification; immigration is not a Census response. |
| 2 | 1930 Mexican classification, 1970/1980 origin | Lange's specific1936 Los Angeles housing alley | NEW full LOC photograph; existing origin scans | Caption records condemned housing/rent; no resident identity inferred. `mexican` is contextual reading location, no1936 Census node or new edge. Wichita family photo still permission-dependent. |
| 3 | Distinct Census Island Areas scope first | Petition, Women's League page, named sovereign, protest letter | NEW two NARA petition pages + existingLOC portrait | Same-record NARA/DocsTeach alternative has specific public-domain/use evidence; UHM/Bishop scans remain uncleared. Queen letter scan blocked. Collective resistance complicates the reach of the administrative frame; original outside-in camera/7curves retained. |
| 4 | 1990 one-circle instruction / 2000 one-or-more wording | Ryan Graham and Harold McDougall arguments | Typeset short attributed excerpt/summary, not facsimile scans | Recognition versus preservation of discrimination data are kept as distinct witness arguments. No assumed blanket public-domain status for private testimony; no2050 evidence association. |

Lange metadata was retrieved from official LOC JSON after earlier403 failures; item `No known restrictions` checked against FSA/OWI collection rules. Petition source replacement was checked against NARA595390 `Use: Unrestricted` plus DocsTeach `Public Domain, Free of Known Copyright Restrictions`. No blanket clearing of NARA holdings or university reproductions.

The viewer-controlled sequence is chapter network animation → SVG camera focus → persistent evidence → Next/Back → Explore → Continue chapter. Evidence has no automatic-dismiss timer. Changing a frame updates its real Year/Category association and the camera together; Explore returns to the original full `0 0 1920 1080` viewBox. Pan/zoom changes only the SVG viewBox, never node coordinates or historical edge endpoints.


Seventeen frame definitions are in `src/data/evidenceFrames.ts`; the association catalog is in `src/data/evidenceAssociations.ts`. All `relatedEdgeIds` remain empty because edge-level historical verification has not been established. Existing adjacency highlights are editorial location, not proof. Explore collects current chapter Year/Category references and reopens matching frames.

## Integrated Iteration / Canonical Shortlist

The successfully audited Notion shortlist/storyboard was reused, without broad new image searches. This iteration does not undertake the separate p5 fidelity overhaul.

| Chapter | Implemented | Rights / gaps |
| --- | --- | --- |
| Opening O1 | Real lines first, then four scan fragments plus NARA-attributed 1790 classification text while lines are still growing | Original 1790 household schedule image NOT implemented. Uniform federal blank forms were not supplied; the curated NARA blog shows an Enumeration Act, not a household return. |
| Ch.1 N1/N2 | 1930 field image, enumerator-rule summary, birthplace detail, Ng Shee visa/village-map institutional description | Visa/map scans withheld pending item-level reproduction and person/credit review. Immigration context at `chinese`, no invented 1931 Census node. |
| Ch.2 D1/D2/D3 | 1930 Mexican rule summary; actual separate 1970 origin and 1980 origin images | Lange LOC 2017759630 could not be reverified (403/security challenge), so D3 image is NOT embedded. No generic substitute. |
| Ch.3 B1-B4 | Petition summary/link → LOC portrait → NARA Queen-letter summary/link → Census Island Areas historical scope | B1 reproduction/cultural rights unresolved; B3 scan lacks item-specific confirmation. Both are attributed text only, not scan implementation. |
| Ch.4 U1/U2 | 1990 race instructions facsimile → short Ryan Graham oral excerpt → 2000 one-or-more-races image | 1990 comparison uses official instructions, not a completed return. Hearing is context about 2000, not a 1997 Census node; no 2050 documentary association. |

Chapter 3: five original anchors visible first; 1700ms recognition hold before seven original incoming curves; 2400ms camera follow; 1500ms widening; straight associated lines begin after 4600ms. Evidence begins after the 6800ms line/camera entrance. Only viewBox and timing change; anchors, category coordinates, source pairs and cubic control-point formula (30%/70%, 60px upward offset) remain intact. The read-only original verifier now compares anchor coordinates and seven unique island/category pairs directly.

New derivatives: full-page federal Census scans, no invented content; official PDF/source, credit, alt and statutory reuse assessment in `src/data/archiveAssets.ts`. Presentation crops are separate from full-file derivatives.
- `census-1970-origin-field.webp`: PDF page 2 / printed Page 6, 1428x1600, grayscale 140dpi, WebP q85. SHA256 `aedcfe09f1567d472a73c0d9fd59113e9849fbe122e804db24518fff49be254f`.
- `census-1980-questionnaire.webp`: PDF page 1 / printed Page 2, 1518x967, 80dpi, WebP q85. SHA256 `cc48d8cceed62f7699b357cf5c1406e1846e59d56442e8ca176fa403295cc6d5`.
- `census-1990-instructions.webp`: official facsimile PDF page 2 / E-2, 1190x1540, grayscale 140dpi, WebP q85. SHA256 `61999a455a54d2516ccc7e8360e5e21b2092723a008439900bdcc682dc24e6da`.

Text provenance: [1790 NARA](https://www.archives.gov/research/census/1790), [1930 rules](https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.1930_Census.html), [Ng Shee visa](https://www.archives.gov/boston/featured-documents/immigration-visa.html) and [village map](https://www.archives.gov/education/lessons/chinese-exclusion.html), [petition UHM](https://libweb.hawaii.edu/digicoll/annexation/petition.php), [Queen letter NARA](https://www.archives.gov/education/lessons/hawaii-petition), [Island Areas](https://www.census.gov/programs-surveys/decennial-census/decade/2020/planning-management/count/island-areas.html), [1997 hearing](https://www.govinfo.gov/content/pkg/CHRG-105hhrg45174/html/CHRG-105hhrg45174.htm). Ryan Graham's short oral excerpt was checked against the May 22, 1997 statement; a short attributed quotation is used, not a blanket claim that privately authored testimony is copyright-free.

Integrated QC: check/build and 14-frame camera/ID/image-file tests PASS; source verifier PASS (475 raw / 161 script / 48 exhibit / 209 display). Natural-motion navigation through fourteen frames/Ending PASS, 1970 hold 10.5s and Back PASS, endpoint arrays unchanged. Opening overlap captured while the final real edge was still at 57% growth. Chapter 3 origins/incoming/widening viewBoxes differ; Explore retains seven curves. Reduced-motion narrow-screen navigation, actual image decode and Hawaiian evidence reopening PASS; no petition image loaded. Artistic approval PENDING. Full p5 animation fidelity is preserved as current working treatment, not newly certified by this scope.

Visual review captures under `project/review-artifacts/`: `integrated-opening-lines.png`, `integrated-opening-overlap.png`, `integrated-ch3-origins.png`, `integrated-ch3-incoming.png`, `integrated-ch3-network.png`, four `integrated-ch3-<frameId>.png` evidence captures, `integrated-ch3-explore.png`, `integrated-1970-origin.png`, `integrated-1980-origin.png`. Browser capture can add margins/alter viewport; geometry/QC was measured independently. Ignored review/research is not force-staged or published.

Additional verified captures: `integrated-opening-receded.png` (all montage image opacity 0) and `integrated-ch3-network-wide.png` (natural-motion entry still active, full viewBox restored, all 7 curves). The initial reduced-motion-to-natural quick capture was replaced; it had already reached the evidence camera and was not a valid wide-shot measurement.


## Runtime

The validated runtime is Node `22.23.5` for Apple Silicon (`darwin arm64`), installed in a project-specific NVM directory outside the repository. In a new terminal, start an ARM64 shell and initialize that runtime without changing shell profiles or shared NVM versions:

```sh
arch -arm64 zsh -l
export NVM_DIR="$HOME/.local/share/identity-discontinuity-web/nvm"
source "$HOME/.nvm/nvm.sh" --no-use
nvm use 22.23.5
node -p 'process.version + " " + process.platform + " " + process.arch'
npm --version
```

Run project commands in that same shell:

```sh
npm run check
npm run build
npm run dev
```

Verify the source extraction against the original p5 `setup()` draw output with:

```sh
node --experimental-strip-types scripts/verify-original-network.mjs
node scripts/verify-evidence-associations.mjs
node scripts/verify-evidence-camera.mjs
```

The development URL is <http://127.0.0.1:5173/identity-discontinuity-web/>. After a successful build, `make preview` serves `dist/` at port 4173 under the same base path. `make install` runs `npm ci`; use it only for an explicitly approved dependency reinstallation, not routine startup.

Dependencies are project-local in `node_modules/`; this project does not use a Python virtual environment. `package.json` and `package-lock.json` define the approved dependency set. Do not change them or install additional tools without approval.

## Research and publication boundary

`public/archives/` contains only the seven registered WebP derivatives. Each source URL, credit, rights assessment, and alt text is in `src/data/archiveAssets.ts`; full originals remain linked in the detail dialog. Presentation crops do not alter the stored derivatives. Verify jurisdiction-specific rights and the final output allowlist before publication. Do not imply that an archival subject belonged to a Census category without evidence. Do not publish `2024 ref/`, research, private material, credentials or uncleared assets.

The current working branch is `develop-framework`. The MVP changes remain local for Creative Director review. `AGENTS.md` is a local ignored working agreement and is not in the index; `.vscode/settings.json` remains an untracked personal terminal-approval setting. Ignored files may still exist in Git history, and ignore rules do not make a publication safe. No GitHub Pages workflow is present in the current worktree.

Local commits are permitted within the approved Autopilot scope. Only the user may push or authorize deployment. A local build is not proof of a tested live URL.