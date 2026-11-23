# Identity Discontinuity 2026

This is the development workspace for an original, research-led interactive artwork. The Artwork View follows Opening → Chapters 1–4 → Ending, with bounded Category–Year exploration and source-linked chapter text. It reuses 161 unique connections extracted from the 2024 script and keeps 48 prior-exhibition White/Black mappings separate; neither the extracted relationships nor their year-level historical equivalence have been independently verified. Chapter 3 preserves five original island anchors and seven unique Island→Category visual links, separately from its 20 normalized straight Category–Year connections; none are independently verified Census claims. `2024 ref/` is read-only source material.

Four local archival derivatives accompany explicit evidence associations: the 1930 enumerator applicant test schedule, a 1970 Color or Race page, the LOC Liliuokalani portrait, and the 2000 origin/race questions. Federal questionnaire reuse is based on documented U.S. Government authorship under 17 U.S.C. 101/105; the portrait's LOC record states "No known restrictions on publication." These are documented reuse assessments, not universal legal guarantees. The portrait is political context only, not evidence of the photographed person's Census category. Unresolved NARA, university and family-photo candidates remain excluded. The Ending identifies AI-assisted implementation and historical verification limits.

## Evidence Narrative

The viewer-controlled sequence is chapter network animation → SVG camera focus → persistent evidence → Next/Back → Explore → Continue chapter. Evidence has no automatic-dismiss timer. Changing a frame updates its real Year/Category association and the camera together; Explore returns to the original full `0 0 1920 1080` viewBox. Pan/zoom changes only the SVG viewBox, never node coordinates or historical edge endpoints.

- Chapter 1: two details from the 1930 test schedule, Color or Race and birthplace fields, with close/wider-year compositions; existing red diffusion and crisp blue effects remain.
- Chapter 2: `year-1970` questionnaire detail, then `year-1980` historical account with a wider 1970/1980 camera comparison. The second frame displays no 1970 image and explicitly says it is an attributed summary, not an original 1980 questionnaire reproduction. The Census Bureau's 1980 history supports the 100-percent versus 1970 five-percent distinction.
- Chapter 3: Hawaiian political context framed with the original source-art island/category boundary; all seven source curves remain, with no new routes or historical verification claim.
- Chapter 4: 2000 multiple-race wording, separate from the explicitly speculative `2050*` layer. There is no documentary association to 2050.

Six frame definitions are in `src/data/evidenceFrames.ts`; the small association catalog is in `src/data/evidenceAssociations.ts`. All `relatedEdgeIds` remain empty because edge-level historical verification has not been established. Existing adjacency highlights are editorial location, not proof. Explore year/category references reopen the matching evidence frame.

Latest local QC: check/build PASS; six-frame camera/ID tests PASS; source verifier PASS (475 raw / 161 script / 48 exhibit / 209 display). Natural-motion Chapter 2 browser testing passed a 10.5-second unchanged hold, pointer Next/Back/Explore, distinct 1970/1980 cameras, wide return, and 1980 reopening. Endpoint arrays before/after were identical. Reduced-motion navigation through all four chapters and Ending passed; Chapter 3 retained seven island curves and Chapter 4 four speculative branches. Artistic approval remains PENDING. Browser screenshot capture can alter the harness viewport, so screenshot-assisted keyboard and independent no-screenshot pointer tests are reported separately.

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

`public/archives/` contains only the four reviewed WebP derivatives. Each source URL, credit, rights assessment, and alt text is in `src/data/archiveAssets.ts`; full originals remain linked in the detail dialog. Presentation crops do not alter the stored derivatives. Verify jurisdiction-specific rights and the final output allowlist before publication. Do not imply that an archival subject belonged to a Census category without evidence. Do not publish `2024 ref/`, research, private material, credentials or uncleared assets.

The current working branch is `develop-framework`. The MVP changes remain local for Creative Director review. `AGENTS.md` is a local ignored working agreement and is not in the index; `.vscode/settings.json` remains an untracked personal terminal-approval setting. Ignored files may still exist in Git history, and ignore rules do not make a publication safe. No GitHub Pages workflow is present in the current worktree.

Local commits are permitted within the approved Autopilot scope. Only the user may push or authorize deployment. A local build is not proof of a tested live URL.