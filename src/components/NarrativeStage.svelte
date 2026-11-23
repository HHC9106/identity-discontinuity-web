<script lang="ts">
	import { onDestroy, tick, type Snippet } from 'svelte';
	import NetworkStage from './NetworkStage.svelte';
	import ArchiveArtifact from './ArchiveArtifact.svelte';
	import { chapterCopy, chapterTiming, endingCopy, narrativeMotion, narrativeVisual, nextChapter, processCopy, type Chapter, type ChapterEditorial } from '../config/narrative';
	import { archiveAssets } from '../data/archiveAssets';
	import type { LayoutPresetId } from '../layout';
	import { evidenceAssociations } from '../data/evidenceAssociations';
	import { evidenceFrames } from '../data/evidenceFrames';

	export let layoutPreset: LayoutPresetId;
	export let reducedMotion: boolean;
	export let opening: Snippet<[() => void]>;

	type Phase = 'overview' | 'enter' | 'camera' | 'evidence' | 'return' | 'explore' | 'continue' | 'ending';
	let chapter: Chapter = 'opening';
	let phase: Phase = 'overview';
	let selectedEdgeId = '';
	let overviewButton: HTMLButtonElement;
	let continueButton: HTMLButtonElement;
	let keyboardNavigation = false;
	let showProcess = false;
	let evidenceIndex = 0;
	let evidenceAction: HTMLButtonElement;
	let islandShot: 'origins' | 'incoming' | 'network' = 'network';
	let islandTimers: ReturnType<typeof setTimeout>[] = [];
	let islandRun = '';
	$: prepareIslandShots(chapter, phase, reducedMotion);
	onDestroy(() => islandTimers.forEach(clearTimeout));

	function prepareIslandShots(current: Chapter, state: Phase, reduced: boolean) {
		const key = `${current}:${state}:${reduced}`;
		if (key === islandRun) return;
		islandRun = key;
		islandTimers.forEach(clearTimeout);
		islandTimers = [];
		islandShot = current === 'chapter3' && state === 'enter' && !reduced ? 'origins' : 'network';
		if (islandShot !== 'origins') return;
		islandTimers = [setTimeout(() => islandShot = 'incoming', 1700), setTimeout(() => islandShot = 'network', 4500)];
	}
	$: frames = evidenceFrames[chapter] ?? [];
	$: frame = frames[evidenceIndex];
	$: association = chapter === 'opening' ? undefined : phase === 'explore' ? { ...evidenceAssociations[chapter], relatedYearIds: [...new Set(frames.flatMap((item) => item.relatedYearIds))], relatedCategoryIds: [...new Set(frames.flatMap((item) => item.relatedCategoryIds))] } : frame;
	$: cameraFrame = phase === 'camera' || phase === 'evidence' ? frame : undefined;
	$: entryDuration = chapter === 'opening' ? narrativeMotion.opening : chapter === 'chapter3' ? 6800 : chapterTiming[chapter].evidenceDelay;
	$: networkPhase = phase === 'camera' || phase === 'evidence' || phase === 'return' ? 'explore' : phase;

	function reopenEvidence(referenceId?: string) {
		if (phase !== 'explore') return;
		evidenceIndex = Math.max(0, frames.findIndex((item) => referenceId && (item.relatedYearIds.includes(referenceId) || item.relatedCategoryIds.includes(referenceId))));
		selectedEdgeId = '';
		phase = 'camera';
	}

	async function finishCamera() {
		if (phase !== 'camera' && phase !== 'return') return;
		phase = phase === 'return' ? 'explore' : 'evidence';
		await tick();
		if (keyboardNavigation) (phase === 'evidence' ? evidenceAction : continueButton)?.focus();
	}

	function changeEvidence(direction: number, event: MouseEvent) {
		keyboardNavigation = event.detail === 0;
		evidenceIndex = Math.max(0, Math.min(frames.length - 1, evidenceIndex + direction));
		selectedEdgeId = '';
		phase = 'camera';
	}

	function explore(event: MouseEvent) {
		keyboardNavigation = event.detail === 0;
		selectedEdgeId = '';
		phase = 'return';
	}
	$: activeTiming = chapter === 'opening' ? undefined : chapterTiming[chapter];
	$: if (reducedMotion) settleWithoutMotion(chapter, phase);

	async function settleWithoutMotion(current: Chapter, state: Phase) {
		await tick();
		if (!reducedMotion) return;
		if (phase === 'continue') finishContinue();
		if (phase === 'enter' && current === 'opening') finishOpening();
		if (phase === 'enter') finishEnter();
		if (state === 'camera' || state === 'return') finishCamera();
	}

	function begin(event: MouseEvent) {
		keyboardNavigation = event.detail === 0;
		selectedEdgeId = '';
		evidenceIndex = 0;
		showProcess = false;
		chapter = 'opening';
		phase = 'enter';
	}

	function finishOpening() {
		if (chapter === 'opening' && phase === 'enter') chapter = 'chapter1';
	}

	async function finishEnter() {
		if (phase !== 'enter') return;
		evidenceIndex = 0;
		phase = 'camera';
		await tick();
	}

	function advance(event: MouseEvent) {
		if (phase !== 'explore') return;
		keyboardNavigation = event.detail === 0;
		selectedEdgeId = '';
		evidenceIndex = 0;
		showProcess = false;
		phase = 'continue';
	}

	async function finishContinue() {
		if (phase !== 'continue') return;
		const next = nextChapter(chapter);
		if (next) {
			chapter = next;
			phase = 'enter';
			return;
		}
		phase = 'ending';
		selectedEdgeId = '';
		await tick();
		if (keyboardNavigation) continueButton?.focus();
	}

	function replay() {
		selectedEdgeId = '';
		evidenceIndex = 0;
		showProcess = false;
		chapter = 'opening';
		phase = 'enter';
	}
</script>

<div class="narrative-stage" data-chapter={chapter} data-narrative-phase={phase} data-evidence-frame={cameraFrame?.frameId}
	style={`--chapter-enter:${activeTiming?.enter ?? narrativeMotion.enter}ms;--chapter-memory:${narrativeMotion.memory}ms;--red-start:${narrativeMotion.redStart}ms;--blue-start:${narrativeMotion.blueStart}ms;--line-growth:${narrativeMotion.lineGrowth}ms;--territorial-draw:${narrativeMotion.territorialDraw}ms;--territorial-category-line-delay:${narrativeMotion.territorialCategoryLineDelay}ms;--territorial-category-line-reveal:${narrativeMotion.territorialCategoryLineReveal}ms;--chapter-previous-opacity:${narrativeVisual.previous};--chapter-current-opacity:${narrativeVisual.current};--speculative-draw:${narrativeMotion.speculativeDraw}ms;--evidence-duration:${narrativeMotion.evidenceDuration}ms`}>
	<div class="narrative-network" inert={phase !== 'explore' && phase !== 'ending'}>
		<NetworkStage {layoutPreset} artworkView={true} {selectedEdgeId} onSelect={(id) => (selectedEdgeId = id)}
			islandShot={chapter === 'chapter3' && phase === 'enter' ? islandShot : undefined}
			cameraFrame={phase === 'camera' || phase === 'evidence' ? frame : undefined} onCameraSettled={finishCamera}
			evidenceAssociation={phase === 'continue' || phase === 'overview' || phase === 'ending' || phase === 'enter' ? undefined : association} evidenceLocated={phase === 'camera' || phase === 'evidence' || phase === 'explore'} evidenceExamining={phase === 'evidence'} evidenceTrace={phase === 'explore'} onEvidenceOpen={reopenEvidence}
			openingActive={chapter === 'opening' && phase === 'enter'}
			chapter={phase === 'overview' || phase === 'ending' || (phase === 'continue' ? nextChapter(chapter) : chapter) === 'opening' ? undefined : phase === 'continue' ? nextChapter(chapter) : chapter}
			ending={phase === 'ending'}
			narrativePhase={networkPhase} {reducedMotion} />
	</div>

	{#if phase === 'overview'}
		<button class="narrative-action" bind:this={overviewButton} onclick={begin}>Begin</button>
	{:else if chapter === 'opening'}
		{@render opening(finishOpening)}
	{:else if phase === 'continue'}
		<div class="memory-pause" aria-hidden="true" onanimationend={finishContinue}></div>
	{:else if phase === 'enter'}
		{@const copy = chapterCopy[chapter]}
		<div class="narrative-caption chapter-enter" style={`--chapter-title-duration:${entryDuration}ms`} onanimationend={(event) => { if (event.target === event.currentTarget) finishEnter(); }}>
			<p>{copy.number}</p>
			<h1>{copy.title}</h1>
			<p>{copy.line}</p>
		</div>
	{:else if phase === 'camera' || phase === 'return'}
		<div class="camera-caption" aria-live="polite">{phase === 'return' ? 'Returning to the network' : frame?.label}</div>
	{:else if phase === 'evidence'}
		{@const copy = chapterCopy[chapter]}
		<div class="located-evidence" class:territorial-context={chapter === 'chapter3'} data-evidence-beat="hold" data-evidence-frame={frame.frameId}>
			{@render evidenceBlock(copy)}
			<nav class="evidence-actions" aria-label="Evidence sequence">
				<button type="button" onclick={(event) => changeEvidence(-1, event)} disabled={evidenceIndex === 0}>Back</button>
				<span>{evidenceIndex + 1} / {frames.length}</span>
				{#if evidenceIndex < frames.length - 1}<button bind:this={evidenceAction} onclick={(event) => changeEvidence(1, event)}>Next</button>
				{:else}<button bind:this={evidenceAction} onclick={explore}>Explore</button>{/if}
			</nav>
		</div>
	{:else if phase === 'ending'}
		<div class="narrative-caption ending-caption">
			<p>ENDING</p>
			<h2>{endingCopy.title}</h2>
			<p>{endingCopy.line}</p>
			<button class="return-action" aria-expanded={showProcess} onclick={() => (showProcess = !showProcess)}>{showProcess ? 'Close process note' : 'Process + sources'}</button>
			<button class="return-action" bind:this={continueButton} onclick={replay}>Replay the work</button>
		</div>
		{#if showProcess}
			<aside class="process-note" aria-label="Process, source status, and credits">
				<h3>{processCopy.title}</h3>
				{#each processCopy.paragraphs as paragraph (paragraph)}<p>{paragraph}</p>{/each}
				<nav class="evidence-sources" aria-label="Historical sources">
					<a href="https://www.archives.gov/research/census/1790" target="_blank" rel="noreferrer">Opening / NARA 1790 classification summary; no schedule image reproduced</a>
					{#each Object.values(chapterCopy).flatMap((copy) => copy.sources) as source (source.url)}<a href={source.url} target="_blank" rel="noreferrer">{source.label} <span aria-hidden="true">↗</span></a>{/each}
				</nav>
			</aside>
		{/if}
	{:else}
		{@const copy = chapterCopy[chapter]}
		<div class="narrative-caption chapter-live">
			<p>{copy.number}</p>
			<h2>{copy.title}</h2>
			<p>{copy.line}</p>
			<button class="evidence-toggle" onclick={() => reopenEvidence()}>Evidence + sources</button>
		</div>
		<button class="narrative-action" bind:this={continueButton} onclick={advance}>Continue <span aria-hidden="true">→</span></button>
	{/if}
</div>

{#snippet evidenceBlock(copy: ChapterEditorial)}
	{@const asset = archiveAssets[frame.archivalItemId]}
	<section class="chapter-evidence" aria-label={`${copy.title}: historical evidence, editorial context, and sources`}>
		<p class="perspective-label">{frame.perspective === 'institutional' ? 'INSTITUTIONAL CLASSIFICATION' : frame.perspective === 'testimony' ? 'NAMED TESTIMONY / ARGUMENT' : frame.perspective === 'collective' ? 'COLLECTIVE POLITICAL EXPERIENCE' : 'LIVED PLACE / PERSON'}</p>
		{#if association}<p class="association-label">{association.associationType === 'directEvidence' ? 'DOCUMENTARY WORDING' : 'HISTORICAL CONTEXT'} · {association.label}</p>{/if}
		{#if frame.showImage}<ArchiveArtifact {asset} evidenceDetail={frame} />
		{:else}<p class="documentary-summary">{frame.textHeading ?? frame.label}</p><blockquote class="text-evidence">{frame.textBody ?? frame.verifiedClaim}</blockquote><p class="summary-status">{frame.textCredit}</p><p class="summary-status">{frame.textStatus ?? 'Attributed source summary, not an image reproduction.'}</p>{/if}
		<p class="summary-status">SOURCE STATUS · {frame.rightsStatus}</p>
		{#if frame.visualBlocked}<p class="visual-blocked">VISUAL BLOCKED · {frame.visualBlocked}</p>{/if}
		<div class="evidence-copy">
			<p class="historical-evidence">{association?.verifiedClaim}</p>
			{#if frame.narrativeBridge}<p class="narrative-bridge">{frame.narrativeBridge}</p>{/if}
			{#if chapter === 'chapter4'}<p class="editorial-question">2050* · IMAGINED, NOT DOCUMENTED</p>{/if}
		</div>
		<nav class="evidence-sources" aria-label="Chapter sources">
			<a href={frame.sourceUrl} target="_blank" rel="noreferrer">Source for this evidence frame</a>
			{#each copy.sources as source (source.url)}<a href={source.url} target="_blank" rel="noreferrer">{source.label} <span aria-hidden="true">↗</span></a>{/each}
		</nav>
	</section>
{/snippet}

<style>
	.narrative-stage, .narrative-network { position: absolute; inset: 0; }
	.narrative-network[inert] { pointer-events: none; }
	.narrative-caption { position: absolute; z-index: 4; left: 8%; top: 5%; max-width: 80%; color: var(--paper); }
	.narrative-caption h1, .narrative-caption h2 { margin: 4px 0; font: 400 clamp(18px, 3rem, 48px)/1.08 Georgia, serif; }
	.narrative-caption p { margin: 0; color: var(--muted); font: 12px/1.35 "SFMono-Regular", Consolas, monospace; }
	.chapter-enter { pointer-events: none; animation: chapter-title var(--chapter-title-duration, var(--chapter-enter)) ease both; }
	.chapter-live { pointer-events: none; }
	.ending-caption { pointer-events: none; }
	.evidence-toggle { margin-top: 8px; border: 0; border-bottom: 1px solid #879191; padding: 5px 0; background: transparent; color: var(--paper); font-size: 10px; cursor: pointer; pointer-events: auto; }
	.located-evidence { position: absolute; z-index: 5; right: 4%; top: 18%; width: min(460px, 30%); height: 72%; max-height: 72%; display: grid; grid-template-rows: minmax(0, 1fr) auto; overflow: hidden; pointer-events: auto; background: #111315f2; padding: 12px; }
	.located-evidence.territorial-context { top: 12%; max-height: 78%; width: min(360px, 26%); }
	.camera-caption { position: absolute; z-index: 4; top: 5%; right: 4%; color: var(--accent); font: 12px/1.4 Georgia, serif; }
	.evidence-actions { position: sticky; bottom: 0; background: #111315; display: flex; justify-content: space-between; gap: 12px; align-items: center; margin-top: 14px; }
	.evidence-actions button { pointer-events: auto; position: relative; z-index: 6; border: 0; border-bottom: 1px solid currentColor; padding: 8px 0; background: transparent; color: var(--paper); cursor: pointer; min-height: 44px; }
	.evidence-actions button:disabled { opacity: .3; cursor: default; }
	.evidence-actions span, .summary-status { color: var(--muted); font: 10px/1.4 "SFMono-Regular", Consolas, monospace; }
	.documentary-summary { font: 400 22px/1.5 Georgia, serif; color: var(--paper); }
	.text-evidence { margin: 12px 0; font: 18px/1.5 Georgia, serif; color: var(--paper); }
	.perspective-label { margin: 0 0 6px; color: #b6cbc5; font: 10px/1.4 "SFMono-Regular", Consolas, monospace; }
	.visual-blocked { border-left: 1px solid #d6b473; padding-left: 8px; color: #d6b473; font: 10px/1.4 "SFMono-Regular", Consolas, monospace; }
	.evidence-copy .narrative-bridge { border-top: 1px solid #56635f; padding-top: 8px; color: #d6e1dc; }
	.association-label { color: var(--accent); margin: 0 0 8px; font: 9px/1.4 "SFMono-Regular", Consolas, monospace; }
	.chapter-evidence { min-height: 0; overflow: auto; color: var(--paper); }
	.evidence-sources { color: var(--accent); font: 8px/1.5 "SFMono-Regular", Consolas, monospace; }
	.evidence-copy { background: #111315ed; padding: 8px 10px; }
	.evidence-copy p { margin: 0 0 8px; padding: 0; font: 11px/1.45 "SFMono-Regular", Consolas, monospace; }
	.evidence-copy .editorial-question { color: #d3c8a9; }
	.evidence-sources { display: grid; gap: 5px; }
	.evidence-sources a { width: fit-content; color: inherit; text-decoration-color: #b6a771; text-underline-offset: 3px; pointer-events: auto; }
	.evidence-sources a:hover { color: var(--paper); }
	.process-note { position: absolute; z-index: 4; left: 8%; bottom: 18%; width: min(620px, 72%); max-height: 40%; overflow: auto; padding: 14px 18px; border-left: 1px solid var(--accent); background: #111315eb; color: var(--paper); }
	.process-note h3 { margin: 0 0 8px; font: 400 18px/1.1 Georgia, serif; }
	.process-note p { margin: 0 0 8px; color: #b7bfba; font: 10px/1.5 "SFMono-Regular", Consolas, monospace; }
	.memory-pause { animation: hold-memory var(--chapter-memory) linear; }
	.narrative-action, .return-action { border: 0; border-bottom: 1px solid currentColor; padding: 5px 0; color: var(--paper); background: transparent; cursor: pointer; pointer-events: auto; }
	.narrative-action { position: absolute; z-index: 4; right: 4%; bottom: 3%; min-height: 44px; padding: 8px 0; }
	.return-action { display: block; margin-top: 10px; font-size: 12px; }
	@keyframes chapter-title { 0% { opacity: 0; } 15%, 66% { opacity: 1; } 100% { opacity: 0; } }
	@keyframes hold-memory { from { opacity: 0; } to { opacity: 1; } }
	@media (max-width: 800px) {
		.narrative-caption { top: 4%; left: 5%; max-width: 90%; }
		.narrative-caption h1, .narrative-caption h2 { font-size: 18px; }
		.narrative-caption p { font-size: 9px; }
		.narrative-action { font-size: 12px; }
		.located-evidence, .located-evidence.territorial-context { left: 5%; top: 42%; width: 90%; max-height: 43%; }
		.process-note { left: 5%; bottom: 18%; width: 90%; max-height: 58%; }
	}
	@media (prefers-reduced-motion: reduce) { .chapter-enter, .memory-pause { animation: none; opacity: 1; translate: none; } }
</style>