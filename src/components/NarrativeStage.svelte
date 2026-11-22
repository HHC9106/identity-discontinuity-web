<script lang="ts">
	import { tick, type Snippet } from 'svelte';
	import NetworkStage from './NetworkStage.svelte';
	import { chapterCopy, chapterTiming, endingCopy, narrativeMotion, narrativeVisual, nextChapter, processCopy, type Chapter, type ChapterEditorial } from '../config/narrative';
	import type { LayoutPresetId } from '../layout';

	export let layoutPreset: LayoutPresetId;
	export let reducedMotion: boolean;
	export let opening: Snippet<[() => void]>;

	type Phase = 'overview' | 'enter' | 'explore' | 'continue' | 'ending';
	let chapter: Chapter = 'opening';
	let phase: Phase = 'overview';
	let selectedEdgeId = '';
	let overviewButton: HTMLButtonElement;
	let continueButton: HTMLButtonElement;
	let keyboardNavigation = false;
	let showEvidence = false;
	let showProcess = false;
	$: activeTiming = chapter === 'opening' ? undefined : chapterTiming[chapter];
	$: if (reducedMotion) settleWithoutMotion(chapter, phase);

	function settleWithoutMotion(current: Chapter, state: Phase) {
		if (state === 'continue') finishContinue();
		if (state === 'enter' && current === 'opening') finishOpening();
		if (state === 'enter' || state === 'continue') finishEnter();
	}

	function begin(event: MouseEvent) {
		keyboardNavigation = event.detail === 0;
		selectedEdgeId = '';
		showEvidence = false;
		showProcess = false;
		chapter = 'opening';
		phase = 'enter';
	}

	function finishOpening() {
		if (chapter === 'opening' && phase === 'enter') chapter = 'chapter1';
	}

	async function finishEnter() {
		if (phase !== 'enter') return;
		phase = 'explore';
		await tick();
		if (keyboardNavigation) continueButton?.focus();
	}

	function advance(event: MouseEvent) {
		if (phase !== 'explore') return;
		keyboardNavigation = event.detail === 0;
		selectedEdgeId = '';
		showEvidence = false;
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
		showEvidence = false;
		showProcess = false;
		chapter = 'opening';
		phase = 'enter';
	}
</script>

<div class="narrative-stage" data-chapter={chapter} data-narrative-phase={phase}
	style={`--chapter-enter:${activeTiming?.enter ?? narrativeMotion.enter}ms;--chapter-memory:${narrativeMotion.memory}ms;--red-start:${narrativeMotion.redStart}ms;--blue-start:${narrativeMotion.blueStart}ms;--line-growth:${narrativeMotion.lineGrowth}ms;--territorial-draw:${narrativeMotion.territorialDraw}ms;--territorial-category-line-delay:${narrativeMotion.territorialCategoryLineDelay}ms;--territorial-category-line-reveal:${narrativeMotion.territorialCategoryLineReveal}ms;--chapter-previous-opacity:${narrativeVisual.previous};--chapter-current-opacity:${narrativeVisual.current};--speculative-draw:${narrativeMotion.speculativeDraw}ms;--evidence-duration:${narrativeMotion.evidenceDuration}ms`}>
	<div class="narrative-network" inert={phase !== 'explore' && phase !== 'ending'}>
		<NetworkStage {layoutPreset} artworkView={true} {selectedEdgeId} onSelect={(id) => (selectedEdgeId = id)}
			chapter={phase === 'overview' || phase === 'ending' || (phase === 'continue' ? nextChapter(chapter) : chapter) === 'opening' ? undefined : phase === 'continue' ? nextChapter(chapter) : chapter}
			ending={phase === 'ending'}
			narrativePhase={phase} {reducedMotion} />
	</div>

	{#if phase === 'overview'}
		<button class="narrative-action" bind:this={overviewButton} onclick={begin}>Begin</button>
	{:else if chapter === 'opening'}
		{@render opening(finishOpening)}
	{:else if phase === 'continue'}
		<div class="memory-pause" aria-hidden="true" onanimationend={finishContinue}></div>
	{:else if phase === 'enter'}
		{@const copy = chapterCopy[chapter]}
		<div class="narrative-caption chapter-enter" style={`--chapter-title-duration:${activeTiming?.enter ?? narrativeMotion.chapterTitle}ms`} onanimationend={(event) => { if (event.target === event.currentTarget) finishEnter(); }}>
			<p>{copy.number}</p>
			<h1>{copy.title}</h1>
			<p>{copy.line}</p>
		</div>
		<div class="chapter-evidence-enter" style={`--evidence-delay:${activeTiming?.evidenceDelay ?? 0}ms`}>
			{@render evidenceBlock(copy)}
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
			<button class="evidence-toggle" aria-expanded={showEvidence} onclick={() => (showEvidence = !showEvidence)}>{showEvidence ? 'Close evidence' : 'Evidence + sources'}</button>
		</div>
		{#if showEvidence}<div class="chapter-evidence-persistent">{@render evidenceBlock(copy)}</div>{/if}
		<button class="narrative-action" bind:this={continueButton} onclick={advance}>Continue <span aria-hidden="true">→</span></button>
	{/if}
</div>

{#snippet evidenceBlock(copy: ChapterEditorial)}
	<section class="chapter-evidence" aria-label={`${copy.title}: historical evidence, editorial context, and sources`}>
		<div class="archive-fragment" aria-label="Designed text treatment, not an archival image">
			<span class="archive-fragment-label">{copy.archiveLabel} · TEXT STUDY, NOT A DOCUMENT REPRODUCTION</span>
			{#each copy.archiveFragment as fragment (fragment)}<p>{fragment}</p>{/each}
		</div>
		<div class="evidence-copy">
			<p class="historical-evidence">{copy.evidence}</p>
			<p class="editorial-question">{copy.question}</p>
		</div>
		<nav class="evidence-sources" aria-label="Chapter sources">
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
	.chapter-evidence-enter, .chapter-evidence-persistent { position: absolute; z-index: 4; top: 5%; right: 4%; width: min(460px, 30%); pointer-events: auto; }
	.chapter-evidence-enter { opacity: 0; animation: evidence-reveal var(--evidence-duration) ease both; animation-delay: var(--evidence-delay); }
	.chapter-evidence { color: var(--paper); }
	.archive-fragment { margin-bottom: 12px; padding: 10px 12px; border-left: 1px solid var(--accent); background: #111315b8; }
	.archive-fragment-label, .evidence-sources { color: var(--accent); font: 8px/1.5 "SFMono-Regular", Consolas, monospace; }
	.archive-fragment p { margin: 6px 0 0; color: #e5e3d6; font: 16px/1.15 Georgia, serif; }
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
	@keyframes evidence-reveal { 0%, 12% { opacity: 0; translate: 0 6px; } 25%, 72% { opacity: 1; translate: 0 0; } 100% { opacity: 0; translate: 0 -4px; } }
	@media (max-width: 800px) {
		.narrative-caption { top: 4%; left: 5%; max-width: 90%; }
		.narrative-caption h1, .narrative-caption h2 { font-size: 18px; }
		.narrative-caption p { font-size: 9px; }
		.narrative-action { font-size: 12px; }
		.chapter-evidence-enter, .chapter-evidence-persistent { top: 20%; right: 5%; width: 90%; max-height: 65%; overflow: auto; padding: 10px; background: #111315e8; }
		.process-note { left: 5%; bottom: 18%; width: 90%; max-height: 58%; }
	}
	@media (prefers-reduced-motion: reduce) { .chapter-enter, .chapter-evidence-enter, .memory-pause { animation: none; opacity: 1; translate: none; } }
</style>