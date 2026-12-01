<script lang="ts">
	import { evidenceReading, indianNamingContext, installationIntroduction, networkReading } from '../data/editorialPreview';
	import { onDestroy, onMount, tick, type Snippet } from 'svelte';
	import { fade } from 'svelte/transition';
	import NetworkStage from './NetworkStage.svelte';
	import ArchiveArtifact from './ArchiveArtifact.svelte';
	import { chapterCopy, chapterFourWideHoldMs, chapterOneEmphasis, chapterQuestionHoldMs, chapterTiming, chapterTwoMotion, closingLine, endingMotion, mobileEndingMotion, narrativeMotion, nextChapter, processCopy, type Chapter, type ChapterEditorial } from '../config/narrative';
	import { territorialRelaySettledMs } from '../config/territorialMotion';
	import { archiveAssets } from '../data/archiveAssets';
	import type { LayoutPresetId } from '../layout';
	import { evidenceAssociations } from '../data/evidenceAssociations';
	import { displayEdges, categories, years } from '../data/sourceDerived2024';
	import { evidenceFrames, mexican1930Context, mcdougallContext } from '../data/evidenceFrames';

	export let layoutPreset: LayoutPresetId;
	export let reducedMotion: boolean;
	export let onMotionSettings: () => void = () => {};
	export let mobilePresentation: 'landscape-first' | 'portrait-adaptation' = 'landscape-first';
	export let mobilePrototype = false;
	export let combinedOpening = false;
	export let ngaNavigation = false;
	let openingAssetsFailed = false;
	$: useCombinedOpening = combinedOpening && !openingAssetsFailed;
	export let opening: Snippet<[() => void]>;

	type Phase = 'overview' | 'enter' | 'camera' | 'direct-camera' | 'evidence' | 'guide-return' | 'return' | 'explore' | 'line-focus' | 'continue' | 'ending';
	let chapter: Chapter = 'opening';
	let phase: Phase = 'overview';
	const openingQuestionLines = ['What happens when the ways we identify ourselves', 'do not fit the identities institutions assign to us?'];
	const openingQuestion = openingQuestionLines.join(' ');
	const openingQuestionFadeMs = 560;
	let openingComplete = false;
	let openingNetworkCenter = { x: 50, y: 50 };
	let openingControlsReady = false;
	let openingControlsTimer: ReturnType<typeof setTimeout>;
	let openingHolding = false;
	const openingDestination = `Enter Chapter ${Number(chapterCopy.chapter1.number)} · ${chapterCopy.chapter1.title}`;
	let openingHintSeen = false;
	let openingHintVisible = false;
	let openingHintTimer: ReturnType<typeof setTimeout>;
	let selectedEdgeId = '';
	let evidenceFromFullNetwork = false;
	const allEvidenceFrames = Object.values(evidenceFrames).flat();
	const evidenceEyebrow: Record<string, string> = {
		'1930-enumerator-rules': '(Adjusted Category) Mixed Black, 1920–1930',
		'1930-color': 'Chinese | 1930 Census',
		'1930-birthplace': 'Chinese | 1930 Census',
		'wong-kim-ark-return': 'Wong Kim Ark | 1894–1895',
		'wong-kim-ark-decision': 'Wong Kim Ark | 1898–1904',
		'1930-mexican-rule': 'Mexican | 1930 Census',
		'lange-community-1936': 'Los Angeles | 1936',
		'1940-mexican-absence': 'Mexican | 1940 Census',
		'1970-origin-field': 'Mexican Origin | 1970 Census',
		'1980-origin-field': 'Mexican Origin | 1980 Census',
		'hawaii-federal-census-1900': 'Hawaiʻi | 1900 Census',
		'hawaiian-petition-1897': 'Hawaiʻi | 1897 Petition',
		'hawaiian-womens-petition-1897': 'Hawaiʻi | 1897 Petition',
		'hawaiian-political-context': 'Hawaiʻi | Political Context',
		'hawaiian-letter-1898': 'Hawaiʻi | 1898 Letter',
		'island-census-scope': 'Island Areas | Census Timelines',
		'1990-race-instructions': 'Race Question | 1990 Census',
		'ryan-graham-1997': 'Ryan Graham | 1997 Hearing',
		'2000-multiple-races': 'Race Question | 2000 Census',
	};

	$: focusedEvidenceEdge = evidenceFromFullNetwork ? displayEdges.find((edge) => edge.id === selectedEdgeId) : undefined;
	$: focusedEvidenceLabel = focusedEvidenceEdge ? `${categories.find((item) => item.id === focusedEvidenceEdge.categoryId)?.label} · ${years.find((item) => item.id === focusedEvidenceEdge.yearId)?.year}` : '';
	let openingSkipButton: HTMLButtonElement;
	let endingComplete = false;
	let indianNamingCueActive = false;
	let indianNamingCueTimer: ReturnType<typeof setTimeout>;
	let indianNamingCueKey = '';
	let openingNextButton: HTMLButtonElement;
	let continueButton: HTMLButtonElement;
	let keyboardNavigation = false;
	let showProcess = false;
	let evidenceIndex = 0;
	let evidenceAction: HTMLButtonElement;
	let evidenceBack: HTMLButtonElement;
	let restoreBackFocus = false;
	let pendingEvidenceIndex = 0;
	let pageTurnAt = -Infinity;
	let guidePause: ReturnType<typeof setTimeout>;
	let directFocusTimer: ReturnType<typeof setTimeout>;
	let directPanelTimer: ReturnType<typeof setTimeout>;
	let directCameraReady = false;
	let directPanelVisible = true;
	let reducedQuestionHold: ReturnType<typeof setTimeout>;
	let guideOverviewReady = false;
	const evidenceScroll = new Map<string, number>();
	onDestroy(() => {
		clearTimeout(guidePause);
		clearTimeout(directFocusTimer);
		clearTimeout(directPanelTimer);
		clearTimeout(reducedQuestionHold);
		clearTimeout(openingControlsTimer);
		clearTimeout(openingHintTimer);
		clearTimeout(indianNamingCueTimer);
		clearTimeout(chapterFourEntryTimer);
	});
	let chapterThreeTitleRetiring = false;
	let chapterThreeRelayStarted = false;
	let chapterThreeEntryFocus = false;
	let chapterFourEntryFocus = false;
	let chapterFourEntryTimer: ReturnType<typeof setTimeout>;
	let chapterFourEntryRun = '';
	$: if (chapter !== 'chapter3') chapterThreeRelayStarted = false;
	else if (phase === 'enter') chapterThreeRelayStarted = !reducedMotion;
	$: if (reducedMotion) chapterThreeTitleRetiring = false;
	$: prepareChapterFourEntry(chapter, phase, reducedMotion);
	let annotationCloseButton: HTMLButtonElement;
	let reopenAnnotationButton: HTMLButtonElement;
	let orientationContinueButton: HTMLButtonElement;
	let isPortrait = false;
	let compactLandscape = false;
	let continuedInPortrait = false;
	let orientationReturnFocus: HTMLElement | null = null;
	let orientationQuery: MediaQueryList;
	let orientationPromptWasOpen = false;
	let openingMountReady = false;
	const chapterChoices = ['chapter1', 'chapter2', 'chapter3', 'chapter4'] as const;
	$: visibleChapterChoices = mobilePrototype ? ['chapter1'] as const : chapterChoices;
	let islandShot: 'origins' | 'incoming' | 'network' = 'network';
	let islandTimers: ReturnType<typeof setTimeout>[] = [];
	let islandRun = '';
	$: showOrientationPrompt = mobilePresentation === 'landscape-first' && isPortrait && !continuedInPortrait;
	// Give the montage its full first play after the orientation prompt clears.
	$: if (openingMountReady && !showOrientationPrompt && chapter === 'opening' && phase === 'overview' && !openingComplete) phase = 'enter';
	$: if (showOrientationPrompt && !orientationPromptWasOpen) {
		orientationPromptWasOpen = true;
		void tick().then(() => orientationContinueButton?.focus({ preventScroll: true }));
	} else if (!showOrientationPrompt && orientationPromptWasOpen) {
		orientationPromptWasOpen = false;
		void tick().then(() => {
			if (orientationReturnFocus?.isConnected && orientationReturnFocus !== document.body) orientationReturnFocus.focus({ preventScroll: true });
			else (phase === 'overview' ? openingNextButton : phase === 'enter' ? openingSkipButton : phase === 'line-focus' ? reopenAnnotationButton : annotationCloseButton)?.focus({ preventScroll: true });
			orientationReturnFocus = null;
		});
	}
	onMount(() => {
		orientationQuery = window.matchMedia('(orientation: portrait)');
		const compactQuery = window.matchMedia('(orientation: landscape) and (max-height: 500px)');
		const updateCompact = () => (compactLandscape = compactQuery.matches && mobilePresentation === 'landscape-first');
		const updateOrientation = () => {
			if (orientationQuery.matches && mobilePresentation === 'landscape-first' && !continuedInPortrait) {
				orientationReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
			}
			isPortrait = orientationQuery.matches;
		};
		updateOrientation();
		updateCompact();
		compactQuery.addEventListener('change', updateCompact);
		orientationQuery.addEventListener?.('change', updateOrientation);
		openingMountReady = true;
		return () => {
			orientationQuery.removeEventListener?.('change', updateOrientation);
			compactQuery.removeEventListener('change', updateCompact);
		};
	});
	$: prepareIslandShots(chapter, phase, reducedMotion);
	onDestroy(() => islandTimers.forEach(clearTimeout));

	// Interaction hint for the explorable network (Chapters 1–3 and Explore Full Network). An instruction line
	// shows until the visitor's first hover, focus or selection, which is remembered across chapters and visits.
	// If the visitor stays idle, one line briefly shows its normal hover look. Not in reduced motion.
	const networkHintStorageKey = 'identity-network-hint-seen';
	const networkHintIdleMs = 4000;
	const networkHintDemoMs = 2600;
	let networkHintSeen = true;
	let touchHint = false;
	let networkDemoActive = false;
	let networkDemoKey = '';
	let networkHintTimers: ReturnType<typeof setTimeout>[] = [];
	onMount(() => {
		try { networkHintSeen = window.localStorage.getItem(networkHintStorageKey) === '1'; } catch { networkHintSeen = false; }
		touchHint = window.matchMedia('(hover: none)').matches;
	});
	$: networkHintVisible = !networkHintSeen && phase === 'explore' && (chapter === 'chapter1' || chapter === 'chapter2' || chapter === 'chapter3' || chapter === 'opening');
	$: networkHintText = touchHint ? 'Tap a line to see its census year and context' : 'Hover a line to see its census year · click to read its context';
	$: scheduleNetworkDemo(networkHintVisible && !reducedMotion && chapter !== 'opening' ? chapter : '');
	function clearNetworkHintTimers() {
		networkHintTimers.forEach(clearTimeout);
		networkHintTimers = [];
	}
	function scheduleNetworkDemo(key: string) {
		if (key === networkDemoKey) return;
		networkDemoKey = key;
		clearNetworkHintTimers();
		networkDemoActive = false;
		if (!key) return;
		networkHintTimers.push(setTimeout(() => {
			networkDemoActive = true;
			networkHintTimers.push(setTimeout(() => (networkDemoActive = false), networkHintDemoMs));
		}, networkHintIdleMs));
	}
	function noteNetworkInteraction() {
		if (networkHintSeen) return;
		networkHintSeen = true;
		networkDemoActive = false;
		clearNetworkHintTimers();
		try { window.localStorage.setItem(networkHintStorageKey, '1'); } catch { /* Storage can be unavailable in private browsing. */ }
	}
	onDestroy(clearNetworkHintTimers);

	function prepareChapterFourEntry(current: Chapter, state: Phase, reduced: boolean) {
		const key = `${current}:${state}:${reduced}`;
		if (key === chapterFourEntryRun) return;
		chapterFourEntryRun = key;
		clearTimeout(chapterFourEntryTimer);
		chapterFourEntryFocus = current === 'chapter4' && state === 'enter' && reduced;
		if (current === 'chapter4' && state === 'enter' && !reduced) {
			// Establish the 1990 focus while the full network is still stationary.
			chapterFourEntryTimer = setTimeout(() => chapterFourEntryFocus = true, 650);
		}
	}

	function prepareIslandShots(current: Chapter, state: Phase, reduced: boolean) {
		const key = `${current}:${state}:${reduced}`;
		if (key === islandRun) return;
		islandRun = key;
		islandTimers.forEach(clearTimeout);
		islandTimers = [];
		chapterThreeEntryFocus = false;
		islandShot = current === 'chapter3' && state === 'enter' && !reduced ? 'origins' : 'network';
		if (islandShot !== 'origins') return;
		islandTimers = [
			setTimeout(() => islandShot = 'incoming', 1700),
			setTimeout(() => islandShot = 'network', 4500),
			// Finish the 1900 emphasis while the wide camera is still stationary.
			setTimeout(() => chapterThreeEntryFocus = true, territorialRelaySettledMs + chapterQuestionHoldMs - 1350),
		];
	}
	$: frames = evidenceFrames[chapter] ?? [];
	// Decode each chapter's evidence images while the chapter enters, so a card's first paint already
	// includes its scans. Otherwise the card painted without them, then redrew blank once they decoded.
	const decodedEvidenceImages = new Map<string, HTMLImageElement>();
	// Load the evidence text face up front. It is first used by the first card, and with font-display: swap
	// the card used to paint in the fallback face, then reflow (and gain its scroll hint) when it arrived.
	if (typeof document !== 'undefined') void document.fonts?.load("380 15px 'Source Serif 4'").catch(() => {});
	$: preloadEvidenceImages(frames);
	function preloadEvidenceImages(list: typeof frames) {
		if (typeof Image === 'undefined') return;
		const urls = list.flatMap((item) => [
			...(item.showImage ? [archiveAssets[item.archivalItemId].imageUrl] : []),
			...(item.documentImages ?? []).map((document) => `${import.meta.env.BASE_URL}archives/${document.file}`),
		]);
		for (const url of urls) {
			if (decodedEvidenceImages.has(url)) continue;
			const image = new Image();
			image.src = url;
			image.decode().catch(() => {});
			decodedEvidenceImages.set(url, image);
		}
	}
	$: frame = frames[evidenceIndex];
	$: scheduleIndianNamingCue(chapter, phase, frame?.frameId, reducedMotion);
	function scheduleIndianNamingCue(current: Chapter, state: Phase, frameId: string | undefined, reduced: boolean) {
		const key = `${current}:${state}:${frameId}:${reduced}`;
		if (key === indianNamingCueKey) return;
		indianNamingCueKey = key;
		clearTimeout(indianNamingCueTimer);
		indianNamingCueActive = false;
		if (current === 'chapter2' && state === 'evidence' && frameId === '1930-mexican-rule') {
			indianNamingCueTimer = setTimeout(() => indianNamingCueActive = true, reduced ? 0 : 1100);
		}
	}
	$: referenceFrames = chapter === 'chapter1' ? frames.filter((item) => item.associationType === 'directEvidence') : frames;
	$: chapterFourGuide = chapter === 'chapter4' && phase === 'guide-return';
	$: association = phase === 'direct-camera' ? frames[pendingEvidenceIndex] : chapterFourGuide && guideOverviewReady ? frames[pendingEvidenceIndex] : chapter === 'opening' ? undefined : phase === 'explore' ? { ...evidenceAssociations[chapter], relatedYearIds: [...new Set(referenceFrames.flatMap((item) => item.relatedYearIds))], relatedCategoryIds: [...new Set(referenceFrames.flatMap((item) => item.relatedCategoryIds))] } : frame;
	$: cameraFrame = phase === 'direct-camera' ? directCameraReady ? frames[pendingEvidenceIndex] : frame : phase === 'camera' || phase === 'evidence' || phase === 'line-focus' ? frame : undefined;
	$: cameraDestination = cameraFrame && frames.find(item => guideLocation(item) === guideLocation(cameraFrame)) || cameraFrame;
	$: chapterOneCameraEdge = chapter === 'chapter1' && cameraFrame && guideLocation(cameraFrame) === 'chinese-1930' ? chapterOneEmphasis.archiveEdgeId : undefined;
	$: finalGuidedReading = phase === 'evidence' && chapter === 'chapter4' && evidenceIndex === frames.length - 1 && !evidenceFromFullNetwork;
	$: entryDuration = chapter === 'opening' ? narrativeMotion.opening : (chapter === 'chapter3' ? territorialRelaySettledMs : chapterTiming[chapter].movementSettled) + chapterQuestionHoldMs;
	$: keepReadingDuringReturn = chapter !== 'opening' && chapter !== 'chapter4' && phase === 'guide-return' && !guideOverviewReady;
	$: networkPhase = phase === 'camera' || phase === 'direct-camera' || phase === 'evidence' || phase === 'return' || phase === 'guide-return' ? 'explore' : phase;

	function guideLocation(item: typeof frame) {
		if (!item) return '';
		if (item.frameId === '1930-enumerator-rules') return 'mixed-black-rules';
		if (['1930-color', '1930-birthplace', 'wong-kim-ark-return', 'wong-kim-ark-decision'].includes(item.frameId)) return 'chinese-1930';
		if (item.chapterTwoShot === 'race' || item.chapterTwoShot === 'community') return 'mexican-1930';
		if (item.chapterTwoShot === 'sample' || item.chapterTwoShot === 'origin') return 'mexican-origin-comparison';
		if (['hawaiian-petition-1897', 'hawaiian-womens-petition-1897', 'hawaiian-political-context', 'hawaiian-letter-1898'].includes(item.frameId)) return 'hawaiian-context';
		if (chapter === 'chapter4' && ['ryan-graham-1997', '2000-multiple-races'].includes(item.frameId)) return 'year-2000';
		return item.frameId;
	}

	function alignChapterRow(row: HTMLElement) {
		const stage = row.closest<HTMLElement>('.narrative-stage');
		const graph = stage?.querySelector<SVGSVGElement>('.network-svg');
		if (!stage || !graph) return;
		let scheduled = 0;
		const update = () => {
			scheduled = 0;
			const first = graph.querySelector<SVGCircleElement>('[data-year-id="year-1790"] .year-node');
			const last = graph.querySelector<SVGCircleElement>('[data-year-id="year-2020"] .year-node');
			if (!first || !last) return;
			const bounds = stage.getBoundingClientRect();
			const start = first.getBoundingClientRect();
			const end = last.getBoundingClientRect();
			row.style.left = `${Math.max(12, start.left + start.width / 2 - bounds.left)}px`;
			row.style.right = `${Math.max(12, bounds.right - end.left - end.width / 2)}px`;
		};
		const queue = () => { if (!scheduled) scheduled = requestAnimationFrame(update); };
		const observer = new ResizeObserver(queue);
		observer.observe(stage);
		observer.observe(graph);
		queue();
		const settle = window.setTimeout(queue, 1800);
		return { destroy() { observer.disconnect(); cancelAnimationFrame(scheduled); clearTimeout(settle); } };
	}

	function startEnding(event: MouseEvent) {
		if (!finalGuidedReading) return;
		keyboardNavigation = event.detail === 0;
		selectedEdgeId = '';
		endingComplete = false;
		phase = 'ending';
	}

	function reopenEvidence(referenceId?: string, edgeId?: string) {
		if (phase !== 'explore') return;
		if (chapter === 'opening') {
			if (!edgeId || !referenceId) return;
			const evidenceChapter = chapterChoices.find((key) => evidenceFrames[key].some((item) => item.frameId === referenceId));
			if (!evidenceChapter) return;
			chapter = evidenceChapter;
			evidenceIndex = evidenceFrames[evidenceChapter].findIndex((item) => item.frameId === referenceId);
			selectedEdgeId = edgeId;
			evidenceFromFullNetwork = true;
			phase = 'camera';
			return;
		}
		const nextIndex = referenceId ? frames.findIndex((item) => item.frameId === referenceId || item.relatedYearIds.includes(referenceId) || item.relatedCategoryIds.includes(referenceId)) : evidenceIndex;
		if (nextIndex < 0) return;
		evidenceIndex = nextIndex;
		selectedEdgeId = edgeId ?? '';
		phase = 'camera';
	}

	function returnToFullNetwork() {
		evidenceFromFullNetwork = false;
		chapter = 'opening';
		phase = 'explore';
		void tick().then(() => document.querySelector<HTMLButtonElement>('.focus-evidence-command')?.focus({ preventScroll: true }));
	}

	function continueInPortrait() {
		continuedInPortrait = true;
		void tick().then(() => {
			if (orientationReturnFocus?.isConnected && orientationReturnFocus !== document.body) orientationReturnFocus.focus({ preventScroll: true });
			else (phase === 'overview' ? openingNextButton : openingSkipButton)?.focus({ preventScroll: true });
			orientationReturnFocus = null;
		});
	}

	function trapOrientationPrompt(event: KeyboardEvent) {
		if (showOrientationPrompt && event.key === 'Tab') {
			event.preventDefault();
			orientationContinueButton?.focus({ preventScroll: true });
		}
	}

	async function finishCamera() {
		if (phase === 'direct-camera') {
			clearTimeout(directPanelTimer);
			evidenceIndex = pendingEvidenceIndex;
			phase = 'evidence';
			directCameraReady = false;
			directPanelVisible = true;
			await tick();
			if (keyboardNavigation) (restoreBackFocus && !evidenceBack?.disabled ? evidenceBack : evidenceAction)?.focus({ preventScroll: true });
			restoreBackFocus = false;
			return;
		}
		if (phase === 'guide-return') {
			if (guideOverviewReady) return;
			guideOverviewReady = true;
			await tick();
			if (phase !== 'guide-return') return;
			clearTimeout(guidePause);
			guidePause = setTimeout(() => {
				if (phase !== 'guide-return') return;
				evidenceIndex = pendingEvidenceIndex;
				phase = 'camera';
			}, reducedMotion ? 0 : chapter === 'chapter4' ? chapterFourWideHoldMs : 400);
			return;
		}
		if (phase !== 'camera' && phase !== 'return') return;
		chapterThreeTitleRetiring = chapter === 'chapter3' && phase === 'return' && !reducedMotion;
		phase = phase === 'return' ? 'explore' : 'evidence';
		await tick();
		if (evidenceFromFullNetwork) (annotationCloseButton ?? evidenceAction)?.focus({ preventScroll: true });
		else if (keyboardNavigation) {
			(phase === 'evidence' ? (restoreBackFocus && !evidenceBack?.disabled ? evidenceBack : evidenceAction ?? annotationCloseButton) : continueButton)?.focus({ preventScroll: true });
		}
		restoreBackFocus = false;
	}

	function changeEvidence(direction: number, event: MouseEvent) {
		const now = performance.now();
		if (phase !== 'evidence' || now - pageTurnAt < 240) return;
		const nextIndex = evidenceIndex + direction;
		if (!frames[nextIndex]) return;
		pageTurnAt = now;
		keyboardNavigation = event.detail === 0;
		restoreBackFocus = direction < 0;
		const sameLocation = guideLocation(frame) === guideLocation(frames[nextIndex]);
		if (chapter === 'chapter3' || sameLocation) {
			evidenceIndex = nextIndex;
			void tick().then(() => {
				if (keyboardNavigation) (restoreBackFocus && !evidenceBack?.disabled ? evidenceBack : evidenceAction)?.focus({ preventScroll: true });
				restoreBackFocus = false;
			});
		} else if (chapter === 'chapter2') {
			selectedEdgeId = '';
			pendingEvidenceIndex = nextIndex;
			directCameraReady = false;
			directPanelVisible = true;
			phase = 'direct-camera';
			clearTimeout(directFocusTimer);
			clearTimeout(directPanelTimer);
			directFocusTimer = setTimeout(() => {
				if (phase !== 'direct-camera') return;
				directCameraReady = true;
				if (frames[pendingEvidenceIndex].chapterTwoShot === 'absence') {
					directPanelTimer = setTimeout(() => directPanelVisible = false, chapterTwoMotion.cameraMs);
				}
			}, reducedMotion ? 0 : 260);
		} else {
			selectedEdgeId = '';
			pendingEvidenceIndex = nextIndex;
			guideOverviewReady = false;
			phase = 'guide-return';
			// A wide target may already be settled, in which case no new camera callback is due.
			void tick().then(() => {
				if (chapter === 'chapter4' && document.querySelector('.network-svg')?.getAttribute('viewBox') === '0 0 1920 1080') finishCamera();
			});
		}
	}

	// Focus rings are for Tab navigation. When the visitor steps with the arrow keys, taps or clicks, focus still
	// moves to the next control (so Tab continues from there) but the ring and its accent box stay hidden.
	let quietFocus = false;
	function handleStepKeys(event: KeyboardEvent) {
		if (event.key === 'Tab') quietFocus = false;
		if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || showOrientationPrompt || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
		const target = event.target;
		if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"], details')) return;
		const forward = event.key === 'ArrowRight';
		const keyboardClick = new MouseEvent('click', { bubbles: true });
		if (phase === 'evidence' && !evidenceFromFullNetwork) {
			if (forward && finalGuidedReading) startEnding(keyboardClick);
			else if (forward && evidenceIndex === frames.length - 1) explore(keyboardClick);
			else changeEvidence(forward ? 1 : -1, keyboardClick);
		} else if (forward && phase === 'overview' && openingControlsReady) selectChapter('chapter1', keyboardClick);
		else if (forward && (phase === 'explore' || phase === 'line-focus') && chapter !== 'opening') advance(keyboardClick);
		else return;
		quietFocus = true;
		event.preventDefault();
	}

	function explore(event: MouseEvent) {
		keyboardNavigation = event.detail === 0;
		selectedEdgeId = '';
		phase = 'return';
	}
	$: activeTiming = chapter === 'opening' ? undefined : chapterTiming[chapter];
	$: settleWithoutMotion(chapter, phase, reducedMotion);

	async function settleWithoutMotion(current: Chapter, state: Phase, reduced: boolean) {
		clearTimeout(reducedQuestionHold);
		if (!reduced) return;
		await tick();
		if (!reducedMotion || current !== chapter || state !== phase) return;
		if (phase === 'continue') finishContinue();
		if (phase === 'enter' && current === 'opening') finishOpening();
		if (state === 'enter' && current !== 'opening' && phase === 'enter') {
			reducedQuestionHold = setTimeout(finishEnter, chapterQuestionHoldMs);
		}
		if (state === 'camera' || state === 'return' || state === 'guide-return') finishCamera();
	}

	// Watches a card's scroll state. Created with the card element ({@attach}) so its ResizeObserver reports the
	// card's size after the first layout and before the first paint: the scroll hint is then correct on the
	// card's first frame. (As a use: action it ran a frame late, and the card was drawn twice.) When the card
	// changes, the attachment is re-created: the old card's scroll position is saved and the new one restored.
	function evidenceScrollWatcher(frameId: string) {
		return (element: HTMLElement) => {
			let restored = false;
			element.querySelectorAll('details[open]').forEach((details) => { (details as HTMLDetailsElement).open = false; });
			const update = () => {
				if (!restored) {
					restored = true;
					element.scrollTop = evidenceScroll.get(frameId) ?? 0;
				}
				if (element.clientHeight) evidenceScroll.set(frameId, element.scrollTop);
				const scrollDistance = element.scrollHeight - element.clientHeight;
				// Set on the footer directly (not component state), so it applies before this frame is painted.
				const footer = element.closest('.located-evidence')?.querySelector('.evidence-footer');
				footer?.toggleAttribute('data-has-overflow', scrollDistance > 5);
				footer?.toggleAttribute('data-can-scroll', scrollDistance - element.scrollTop > 5);
			};
			const observer = new ResizeObserver(update);
			observer.observe(element);
			element.addEventListener('scroll', update, { passive: true });
			element.addEventListener('load', update, true);
			element.addEventListener('toggle', update, true);
			return () => {
				if (restored && element.clientHeight) evidenceScroll.set(frameId, element.scrollTop);
				observer.disconnect();
				element.removeEventListener('scroll', update);
				element.removeEventListener('load', update, true);
				element.removeEventListener('toggle', update, true);
			};
		};
	}

	function beginOpeningHold() {
		if (document.activeElement === openingSkipButton) keyboardNavigation = true;
		openingHolding = true;
	}

	function finishOpening() {
		if (chapter !== 'opening' || phase !== 'enter') return;
		const restoreFocus = keyboardNavigation || document.activeElement?.classList.contains('opening-skip');
		openingComplete = true;
		chapter = 'opening';
		phase = 'overview';
		if (reducedMotion) revealOpeningControls(restoreFocus);
		else openingControlsTimer = setTimeout(() => revealOpeningControls(restoreFocus), openingQuestionFadeMs);
	}

	function revealOpeningControls(restoreFocus: boolean | undefined) {
		if (chapter !== 'opening' || phase !== 'overview') return;
		openingControlsReady = true;
		if (!openingHintSeen) {
			openingHintSeen = true;
			openingHintVisible = true;
			openingHintTimer = setTimeout(() => openingHintVisible = false, 2100);
		}
		if (restoreFocus) void tick().then(() => openingNextButton?.focus({ preventScroll: true }));
	}

	function selectChapter(nextChapter: typeof chapterChoices[number], event: MouseEvent) {
		keyboardNavigation = event.detail === 0;
		chapter = nextChapter;
		evidenceScroll.clear();
		evidenceIndex = 0;
		selectedEdgeId = '';
		phase = 'enter';
	}

	function exploreFullNetwork(event: MouseEvent) {
		showProcess = false;
		chapter = 'opening';
		selectedEdgeId = '';
		phase = 'explore';
		if (event.detail === 0) void tick().then(() => document.querySelector<HTMLButtonElement>('.chapter-selection button')?.focus());
	}

	async function finishEnter() {
		if (phase !== 'enter') return;
		evidenceIndex = 0;
		selectedEdgeId = '';
		phase = 'camera';
		await tick();
	}

	function advance(event: MouseEvent) {
		if (phase !== 'explore' && phase !== 'line-focus') return;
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
		endingComplete = false;
		selectedEdgeId = '';
	}

	function finishEnding(event?: AnimationEvent) {
		if (phase !== 'ending' || (event && event.target !== event.currentTarget)) return;
		endingComplete = true;
		if (keyboardNavigation) void tick().then(() => continueButton?.focus({ preventScroll: true }));
	}

	$: if (phase === 'ending' && reducedMotion) finishEnding();
	// Phones skip the full-screen finale fade: once the last imagined 2050 line is drawn, the drawn network stays
	// as the final look (as in reduced motion) and the ending card appears.
	$: phoneEnding = compactLandscape || isPortrait;
	let phoneEndingTimer: ReturnType<typeof setTimeout> | undefined;
	$: schedulePhoneEnding(phase === 'ending' && phoneEnding && !reducedMotion);
	function schedulePhoneEnding(active: boolean) {
		clearTimeout(phoneEndingTimer);
		phoneEndingTimer = undefined;
		if (!active) return;
		const { futureStartMs, branchStaggerMs, branchDrawMs, holdAfterDrawMs, branchCount } = mobileEndingMotion;
		phoneEndingTimer = setTimeout(() => finishEnding(), futureStartMs + (branchCount - 1) * branchStaggerMs + branchDrawMs + holdAfterDrawMs);
	}
	onDestroy(() => clearTimeout(phoneEndingTimer));

	function replay(event: MouseEvent) {
		evidenceScroll.clear();
		keyboardNavigation = event.detail === 0;
		openingComplete = false;
		openingControlsReady = false;
		openingHintVisible = false;
		clearTimeout(openingControlsTimer);
		clearTimeout(openingHintTimer);
		openingHolding = false;
		selectedEdgeId = '';
		evidenceIndex = 0;
		showProcess = false;
		chapter = 'opening';
		phase = 'enter';
		if (keyboardNavigation) void tick().then(() => (openingSkipButton ?? document.querySelector<HTMLButtonElement>('.opening-skip'))?.focus());
	}
</script>

<svelte:window onkeydown={handleStepKeys} onpointerdown={() => (quietFocus = true)} />

<div class="narrative-stage" data-chapter={chapter} data-narrative-phase={phase} data-evidence-frame={cameraFrame?.frameId}
	class:motion-reduced={reducedMotion}
	data-mobile-presentation={mobilePresentation}
	class:compact-landscape={compactLandscape}
	class:lightweight-mobile-graphics={compactLandscape || isPortrait}
	class:full-explore={chapter === 'opening' && phase === 'explore'}
	class:combined-opening={useCombinedOpening && chapter === 'opening' && (phase === 'enter' || phase === 'overview')}
	class:chapter-one-annotation-open={chapter === 'chapter1' && (phase === 'evidence' || keepReadingDuringReturn)}
	class:quiet-focus={quietFocus}
	onkeydowncapture={trapOrientationPrompt}
	style={`--chapter-enter:${activeTiming?.enter ?? narrativeMotion.enter}ms;--chapter-memory:${narrativeMotion.memory}ms;--red-start:${narrativeMotion.redStart}ms;--blue-start:${narrativeMotion.blueStart}ms;--line-growth:${narrativeMotion.lineGrowth}ms;--speculative-draw:${narrativeMotion.speculativeDraw}ms;--evidence-duration:${narrativeMotion.evidenceDuration}ms`}>
	<div class="narrative-network" class:finale={phase === 'ending' && !phoneEnding} style={`--ending-fade-start:${endingMotion.fadeStartMs}ms;--ending-fade:${endingMotion.fadeMs}ms`} onanimationend={finishEnding} inert={phase !== 'explore' && !(chapter === 'opening' && openingHolding && phase === 'enter')}>
		<NetworkStage {layoutPreset} artworkView={true} landscapeChapterOneReading={mobilePresentation === 'landscape-first'} {selectedEdgeId} onSelect={(id) => (selectedEdgeId = id)}
			lightweightChapterTwo={compactLandscape || isPortrait}
			lightweightEnding={compactLandscape || isPortrait}
			indianNamingCueActive={chapter === 'chapter2' && phase === 'evidence' && frame?.frameId === '1930-mexican-rule' && indianNamingCueActive}
			chapterThreeRelayStarted={chapterThreeRelayStarted} chapterThreePreviewFrame={chapter === 'chapter3' && phase === 'enter' && chapterThreeEntryFocus ? frames[0] : undefined} islandShot={chapter === 'chapter3' && phase === 'enter' ? islandShot : undefined}
			cameraFrame={cameraFrame} {cameraDestination} directEvidenceMove={phase === 'direct-camera' && directCameraReady} cameraEdgeId={chapterOneCameraEdge} chapterOneGuideReturning={chapter === 'chapter1' && keepReadingDuringReturn} outgoingFrame={keepReadingDuringReturn || chapter === 'chapter2' && (phase === 'guide-return' || phase === 'direct-camera') ? frame : undefined} onCameraSettled={finishCamera} onOpeningHold={beginOpeningHold} onOpeningSettled={finishOpening} onOpeningAssetError={() => (openingAssetsFailed = true)}
			openingHandoffActive={chapter === 'opening' && phase === 'overview' && openingComplete} onOpeningNetworkCenter={(x, y) => (openingNetworkCenter = { x, y })} openingCameraActive={useCombinedOpening && !reducedMotion && chapter === 'opening' && phase === 'enter'}
			evidenceAssociation={phase === 'continue' || phase === 'overview' || phase === 'ending' || phase === 'enter' && !chapterFourEntryFocus ? undefined : association} evidenceLocated={chapterFourEntryFocus || chapterFourGuide || phase === 'camera' || phase === 'direct-camera' || phase === 'evidence' || phase === 'explore' || phase === 'line-focus'} evidenceExamining={phase === 'evidence' || phase === 'direct-camera' || keepReadingDuringReturn} evidenceTrace={phase === 'explore'} hideFocusPanel={evidenceFromFullNetwork} edgeEvidenceFrames={phase === 'explore' ? chapter === 'opening' ? allEvidenceFrames : frames : []} onEvidenceOpen={reopenEvidence}
			openingActive={chapter === 'opening' && phase === 'enter'}
			openingHover={chapter === 'opening' && openingHolding && phase === 'enter' && !reducedMotion}
			chapter={phase === 'overview' || phase === 'ending' || chapter === 'opening' ? undefined : phase === 'continue' && chapter !== 'chapter2' ? nextChapter(chapter) ?? chapter : chapter}
			ending={phase === 'ending'}
			narrativePhase={networkPhase} {reducedMotion} demoActive={networkDemoActive} onInteract={noteNetworkInteraction} />
		{#if phase === 'ending'}
			<p class="ending-future-label">An imagined future, not a Census record</p>
		{/if}
	</div>

	{#if compactLandscape && chapter !== 'opening' && (phase === 'camera' || phase === 'direct-camera' || phase === 'evidence' || phase === 'guide-return' || phase === 'return')}
		<div class="mobile-reading-heading">
			<p>Chapter {chapterCopy[chapter].number}. {chapterCopy[chapter].title}</p>
			<h2>{chapterCopy[chapter].line}</h2>
		</div>
	{/if}

	{#if chapter === 'chapter3' && (!compactLandscape || phase === 'enter' || phase === 'explore') && (phase === 'enter' || phase === 'camera' || phase === 'return' || phase === 'guide-return' || phase === 'explore')}
		<div class="narrative-caption chapter-three-title"
			class:chapter-three-enter={phase === 'enter'}
			class:chapter-three-retiring={chapterThreeTitleRetiring}
			class:chapter-three-settled={phase === 'explore' && !chapterThreeTitleRetiring}
			style={`--chapter-title-duration:${entryDuration}ms`}
			onanimationend={(event) => {
				if (event.target !== event.currentTarget) return;
				if (phase === 'enter') finishEnter();
				else if (chapterThreeTitleRetiring) chapterThreeTitleRetiring = false;
			}}>
			<p>Chapter {chapterCopy.chapter3.number}. {chapterCopy.chapter3.title}</p>
			<h1>{chapterCopy.chapter3.line}</h1>
			{#if networkHintVisible && !chapterThreeTitleRetiring}{@render networkHint()}{/if}
			{#if phase === 'explore' && !chapterThreeTitleRetiring}
				<button class="evidence-toggle quiet-action" onclick={() => reopenEvidence()}>Evidence + Sources</button>
			{/if}
		</div>
	{/if}

	{#if phase === 'overview'}
		{#if openingComplete}
			<div class="opening-network-question" style:--opening-question-fade={openingQuestionFadeMs + 'ms'}
				style:left={openingNetworkCenter.x + '%'} style:top={openingNetworkCenter.y + '%'}>
				<p class="opening-network-question-text"><span>{openingQuestionLines[0]}</span><br />{' '}<span>{openingQuestionLines[1]}</span></p>
				<p class="opening-network-context">Since 1790, the U.S. Census has counted the population every ten years. This diagram connects category labels above to census years below, tracing changes in how race and origin have been classified.</p>
			</div>
		{/if}
		{#if openingControlsReady}
			<div class="opening-handoff opening-first-handoff">
				<button class="opening-next" class:nga-navigation={ngaNavigation} class:opening-hint-visible={openingHintVisible} aria-label={openingDestination} bind:this={openingNextButton} onclick={(event) => selectChapter('chapter1', event)}>
					{#if ngaNavigation}{@render chevron(false, true)}{:else}<span class="opening-fallback-arrow" aria-hidden="true">→</span>{/if}
					<span class="opening-next-label" aria-hidden="true"><span class="nga-chapter-number">01</span>Nationality<br />vs Color</span>
				</button>
				<button class="opening-replay quiet-action" onclick={replay}>Replay Opening</button>
				<button class="opening-motion quiet-action" onclick={onMotionSettings}>Motion Options</button>
			</div>
		{/if}
	{:else if chapter === 'opening' && phase === 'enter'}
		{#if !reducedMotion}
			<div class="opening-title">
				<h1>Identity Discontinuity</h1>
				<p>{openingQuestion}</p>
			</div>
		{/if}
		{#if useCombinedOpening}
			{#if !openingHolding}<button class="opening-skip" bind:this={openingSkipButton} onclick={finishOpening}>Skip Opening</button>{/if}
		{:else}
			{@render opening(finishOpening)}
		{/if}
	{:else if chapter === 'opening' && phase === 'explore'}
		{#if !selectedEdgeId}
		<aside class="chapter-menu chapter-menu-exploring" aria-label="Explore and chapter navigation">
			{#if networkHintVisible}{@render networkHint()}{/if}
			<p class="network-provenance">The network has been adjusted for this version. See Sources &amp; Method.</p>
			<div class="chapter-menu-actions">
				<button aria-expanded={showProcess} aria-controls="network-process" onclick={() => (showProcess = !showProcess)}>{showProcess ? 'Close Sources & Method' : 'Sources & Method'}</button>
				<button onclick={replay}>Replay Opening</button>
				<button onclick={onMotionSettings}>Motion Options</button>
			</div>
		</aside>
		<div class="explore-chapter-row" use:alignChapterRow>{@render chapterNavigation()}</div>
		{#if showProcess}{@render processDisclosure()}{/if}
		{/if}
	{:else if phase === 'line-focus' && evidenceFromFullNetwork}
		<div class="line-focus-actions" aria-label="Selected connection actions">
			<p>{focusedEvidenceLabel}</p>
			<button class="evidence-toggle quiet-action" bind:this={reopenAnnotationButton} onclick={() => { phase = 'evidence'; void tick().then(() => annotationCloseButton?.focus({ preventScroll: true })); }}>Reopen Evidence</button>
			<button class="evidence-toggle quiet-action" onclick={returnToFullNetwork}>Return to Network</button>
		</div>
	{:else if phase === 'continue'}
		<div class="memory-pause" aria-hidden="true" onanimationend={finishContinue}></div>
	{:else if phase === 'enter' && chapter !== 'opening'}
		{#if chapter !== 'chapter3'}
			{@const copy = chapterCopy[chapter]}
			<div class="narrative-caption chapter-enter" style={`--chapter-title-duration:${entryDuration}ms`} onanimationend={(event) => { if (event.target === event.currentTarget) finishEnter(); }}>
				<p>Chapter {copy.number}. {copy.title}</p>
				<h1>{copy.line}</h1>
			</div>
		{/if}
	{:else if phase === 'camera' || phase === 'return' || (phase === 'guide-return' && !keepReadingDuringReturn)}
		{#if phase === 'camera' && frame}
			<p class="camera-caption" aria-live="polite">{frame.chapterTwoShot === 'community' ? '1936 · Los Angeles' : frame.chapterTwoShot === 'absence' ? '1940 · The race code is gone' : frame.label}</p>
		{/if}
	{:else if (phase === 'evidence' || phase === 'direct-camera' || keepReadingDuringReturn) && chapter !== 'opening'}
		{@const copy = chapterCopy[chapter]}
		<div class="located-evidence" inert={keepReadingDuringReturn || phase === 'direct-camera'} tabindex="-1" class:direct-outgoing={phase === 'direct-camera' && !directPanelVisible} class:territorial-context={chapter === 'chapter3'} class:chapter-two-evidence={chapter === 'chapter2'} class:chapter-two-photograph={chapter === 'chapter2' && frame.chapterTwoShot === 'community'} class:chapter-one-annotation={chapter === 'chapter1'} class:wong-annotation={chapter === 'chapter1' && frame.perspective === 'lived'} class:archive-dark={chapter !== 'chapter1' || frame.perspective === 'lived'} data-evidence-beat="hold" data-evidence-frame={frame.frameId}>
			{#if chapter === 'chapter3'}
				{@render evidenceBlock(copy)}
			{:else}
				{#key frame.frameId}
					{#if chapter === 'chapter2'}{@render chapterTwoEvidence()}{:else}{@render evidenceBlock(copy)}{/if}
				{/key}
			{/if}
			<footer class="evidence-footer">
				<p class="evidence-scroll-hint">Scroll to read <span class="scroll-chevron" aria-hidden="true">{@render chevron()}</span></p>
				<nav class="evidence-actions" aria-label="Evidence sequence">
				{#if evidenceFromFullNetwork}
					<span>{focusedEvidenceLabel}</span>
					{#if !compactLandscape}
						<button class="quiet-action" bind:this={annotationCloseButton} onclick={() => { phase = 'line-focus'; void tick().then(() => reopenAnnotationButton?.focus({ preventScroll: true })); }}>Close Evidence</button>
					{/if}
					<button class="quiet-action" bind:this={evidenceAction} onclick={returnToFullNetwork}>Return to Network</button>
				{:else}
					<button type="button" class="directional-action" bind:this={evidenceBack} onclick={(event) => changeEvidence(-1, event)} disabled={evidenceIndex === 0}>{@render chevron(true)} Back</button>
					<span class="evidence-count" aria-live="polite" aria-atomic="true" aria-label={`Evidence ${evidenceIndex + 1} of ${frames.length}: ${frame.label}`}>{evidenceIndex + 1} / {frames.length}</span>
					{#if evidenceIndex < frames.length - 1}<button class="directional-action evidence-primary" bind:this={evidenceAction} onclick={(event) => changeEvidence(1, event)}>Next {@render chevron()}</button>
					{:else if finalGuidedReading}<button class="directional-action evidence-primary" bind:this={evidenceAction} onclick={startEnding}>Next: Ending {@render chevron()}</button>
					{:else}<button class="quiet-action evidence-primary" bind:this={evidenceAction} onclick={explore}>Return to Chapter Network</button>{/if}
				{/if}
				</nav>
			</footer>
		</div>
	{:else if phase === 'ending'}
		{#if endingComplete}
		<div class="ending-card">
			<div class="ending-title"><p>Ending</p><h1>{closingLine}</h1></div>
			<p class="ending-author">2026 visual essay by HaoChe Hung</p>
			<section class="ending-introduction" aria-label="From Installation to Visual Essay">
				<h2>From Installation to Visual Essay</h2>
				{#each installationIntroduction as paragraph}<p>{paragraph}</p>{/each}
			</section>
			<div class="ending-honor" aria-label="2025 installation credits">
				<p class="ending-honor-title">Special thanks to the 2025 dot fill/na team</p>
				<p class="ending-honor-team">Original installation | Varisa Tanti, HaoChe Hung &amp; HaoLun Hung</p>
				<p>Varisa Tanti | Research &amp; Concept Development</p>
				<p>HaoLun Hung | Original p5.js Prototype</p>
			</div>
		</div>
		<div class="narrative-caption ending-caption">
			<button class="return-action directional-action ending-explore" aria-describedby={phoneEnding ? undefined : 'ending-explore-note'} onclick={exploreFullNetwork}>Explore Full Network {@render chevron()}</button>
			{#if !phoneEnding}<p class="ending-explore-note" id="ending-explore-note">Every category and census year in one network · {touchHint ? 'tap' : 'hover or click'} any line</p>{/if}
			<button class="return-action quiet-action" aria-expanded={showProcess} aria-controls="network-process" onclick={() => (showProcess = !showProcess)}>{showProcess ? 'Close Sources & Method' : 'Read Sources & Method'}</button>
			<button class="return-action quiet-action" bind:this={continueButton} onclick={replay}>Replay the Work</button>
		</div>
		{#if showProcess}
			{@render processDisclosure()}
		{/if}
		{/if}
	{:else if chapter !== 'opening'}
		{@const destination = nextChapter(chapter)}
		{#if chapter !== 'chapter3'}
			{@const copy = chapterCopy[chapter]}
			<div class="narrative-caption chapter-live">
				<p>Chapter {copy.number}. {copy.title}</p>
				<h2>{copy.line}</h2>
				{#if networkHintVisible}{@render networkHint()}{/if}
				<button class="evidence-toggle quiet-action" onclick={() => reopenEvidence()}>Evidence + Sources</button>
			</div>
		{/if}
		{#if destination && destination !== 'opening'}
			{@const next = chapterCopy[destination]}
			<div class="opening-handoff">
				<button class="opening-next nga-navigation" aria-label={`${next.number} · ${next.title}`} bind:this={continueButton} onclick={advance}>
					{@render chevron(false, true)}
					<span class="opening-next-label" aria-hidden="true"><span class="nga-chapter-number">{next.number}</span>{next.title}</span>
				</button>
			</div>
		{/if}
	{/if}
	{#if showOrientationPrompt}
		<dialog open class="orientation-prompt" aria-modal="true" aria-labelledby="orientation-prompt-title">
			<p>Best viewed in landscape</p>
			<h2 id="orientation-prompt-title">Turn your device sideways</h2>
			<p>The network and archive are composed across a wider field.</p>
			<button bind:this={orientationContinueButton} onclick={continueInPortrait}>Continue in Portrait</button>
		</dialog>
	{/if}
</div>

{#snippet networkHint()}
	<p class="network-hint" transition:fade={{ duration: reducedMotion ? 0 : 400 }}>{networkHintText}</p>
{/snippet}

{#snippet chevron(back = false, opening = false)}
	<svg class="control-chevron" class:chevron-back={back} class:chevron-opening={opening} aria-hidden="true" width="16" height="22" viewBox="0 0 16 22" fill="none">
		<path d="M5 4l7 7-7 7" stroke="currentColor" stroke-width="1.8" />
	</svg>
{/snippet}

{#snippet sourceDisclosureLabel()}
	<span class="source-show">Source and Reproduction</span><span class="source-hide">Hide Source and Reproduction</span>
{/snippet}

{#snippet chapterNavigation()}
	<nav class="chapter-selection" aria-label="Choose a chapter">
		{#each visibleChapterChoices as chapterChoice (chapterChoice)}
			<button class="directional-action" onclick={(event) => selectChapter(chapterChoice, event)}>{chapterCopy[chapterChoice].number} {chapterCopy[chapterChoice].title} {@render chevron()}</button>
		{/each}
	</nav>
{/snippet}

	{#snippet chapterTwoEvidence()}
		{@const shot = frame.chapterTwoShot}
		{@const selectedMexicanContext = evidenceFromFullNetwork && frame.frameId === mexican1930Context.frameId}
		{@const asset = archiveAssets[frame.archivalItemId]}
		<section {@attach evidenceScrollWatcher(frame.frameId)} class="chapter-evidence chapter-two-reading" data-chapter-two-shot={shot} aria-label={frame.label}>
			<p class="selected-edge-note">{evidenceEyebrow[frame.frameId]}</p>
			<p class="perspective-label">{shot === 'community' ? 'A Person and Place' : 'How the Institution Classified People'}</p>
			{#if shot === 'community'}
				<h2>1936: A neighborhood in Los Angeles</h2>
				<ArchiveArtifact {asset} evidenceDetail={frame} />
				<p class="evidence-narrative">{evidenceReading[frame.frameId]}</p>
			{:else}
				<h2>{selectedMexicanContext ? mexican1930Context.heading : frame.textHeading ?? (shot === 'sample' ? '1970 · Origin or descent' : '1980 · Spanish/Hispanic origin')}</h2>
				<p class="chapter-two-scope">{shot === 'sample' ? 'A separate origin question, asked of a 5% sample' : shot === 'origin' ? 'A separate origin question, asked of everyone' : 'Enumerator instructions for “Color or Race”'}</p>
				{#if frame.showImage}<ArchiveArtifact {asset} evidenceDetail={frame} />{/if}
				{#each frame.documentImages ?? [] as document (document.file)}
					<figure class="chapter-two-instruction">
						<a href={document.sourceUrl} target="_blank" rel="noreferrer"><img src={`${import.meta.env.BASE_URL}archives/${document.file}`} alt={document.alt} /></a>
						<figcaption>{document.caption}</figcaption>
					</figure>
				{/each}
				<p class="evidence-narrative">{evidenceReading[frame.frameId]}</p>
			{/if}

			{#if frame.frameId === '1930-mexican-rule'}
				<section class="chapter-two-context" aria-labelledby="indian-naming-heading">
					<h3 id="indian-naming-heading">{indianNamingContext.heading}</h3>
					<p class="evidence-narrative">{indianNamingContext.body}</p>
					<p class="chapter-two-context-note">{indianNamingContext.mapping}</p>
					<a href={indianNamingContext.form} target="_blank" rel="noreferrer">1950 Census Form P1</a>
				</section>
			{/if}

			<details class="chapter-two-source">
				<summary>{@render sourceDisclosureLabel()}</summary>
				{#if shot === 'community'}<p>The photograph is shown for context; 1936 is not a Census year in the network. The child is not named in the archive record.</p>{/if}
				{#if selectedMexicanContext}<p>{mexican1930Context.caveat}</p>{/if}
				{#if frame.showImage}<p>{asset.credit} · {asset.rightsBasis}</p>{/if}
				{#each frame.documentImages ?? [] as document (document.file)}<p>{document.caption} · {document.rights}</p>{/each}
				<a href={frame.sourceUrl} target="_blank" rel="noreferrer">Open source record</a>
				{#if frame.frameId === '1930-mexican-rule'}
					<nav class="evidence-sources" aria-label="Sources for the name Indian">
						{#each indianNamingContext.sources as source (source.url)}
							<a href={source.url} target="_blank" rel="noreferrer">{source.label}</a>
						{/each}
					</nav>
				{/if}
			</details>
		</section>
	{/snippet}

{#snippet evidenceBlock(copy: ChapterEditorial)}
	{@const asset = archiveAssets[frame.archivalItemId]}
	{@const paperAnnotation = chapter === 'chapter1'}
	<section {@attach evidenceScrollWatcher(frame.frameId)} class="chapter-evidence" data-chapter-one-frame={paperAnnotation ? frame.frameId : undefined} aria-label={`${copy.title}: historical evidence, editorial context, and sources`}>
		<p class="selected-edge-note">{evidenceEyebrow[frame.frameId]}</p>
		<p class="perspective-label">{frame.perspective === 'institutional' ? 'How the Institution Classified People' : frame.perspective === 'testimony' ? 'A Named Account' : frame.perspective === 'collective' ? 'Collective Political Experience' : 'A Person and Place'}</p>
		{#if association}<p class="association-label">{association.associationType === 'directEvidence' ? 'From the document' : 'Historical context'}: {association.label}</p>{/if}
		{#if frame.showImage}
			<ArchiveArtifact {asset} evidenceDetail={frame} />
		{:else}
			<svelte:element this={paperAnnotation ? 'h2' : 'p'} class="documentary-summary">{frame.textHeading ?? frame.label}</svelte:element>
			{#if frame.textBody}<blockquote class="text-evidence">{frame.textBody}</blockquote>{/if}
		{/if}
		{#if frame.documentImages}
			<div class="chapter-one-documents" class:departure-detail={frame.frameId === 'wong-kim-ark-return'}>
				{#each frame.documentImages as document (document.file)}
					<figure>
						<a href={document.sourceUrl} target="_blank" rel="noreferrer">
							<img src={`${import.meta.env.BASE_URL}archives/${document.file}`} alt={document.alt} />
						</a>
						<figcaption>{document.caption}</figcaption>
					</figure>
				{/each}
			</div>

		{/if}
		{#if frame.visualBlocked}<p class="visual-blocked">Image unavailable: {frame.visualBlocked}</p>{/if}
		<div class="evidence-copy">
			<p class="historical-evidence evidence-narrative">{evidenceReading[frame.frameId]}</p>
			{#if frame.frameId === 'island-census-scope'}<p class="evidence-narrative">Hawaiʻi is not one of these four Island Areas.</p>{/if}
		</div>
		{#if frame.frameId === '2000-multiple-races'}
			<aside class="reading-note" aria-label="Civil-rights context">
				<p class="evidence-narrative">{evidenceReading[mcdougallContext.frameId]}</p>
				<p>{mcdougallContext.textCredit}</p>
				<a href={mcdougallContext.sourceUrl} target="_blank" rel="noreferrer">Read the hearing record</a>
			</aside>
		{/if}
		<details class="source-provenance">
			<summary>{@render sourceDisclosureLabel()}</summary>
			{#if frame.frameId === '1930-enumerator-rules'}
				<p>The chapter question groups several categories for comparison. The 1930 instructions specifically classified people of mixed White and Black ancestry as Black regardless of proportion; this was not one uniform rule across every earlier census.</p>
			{/if}
			{#if frame.frameId === 'hawaii-federal-census-1900'}
				<p>The island curves show category relationships in the diagram. The portrait, petitions, and letter provide political context.</p>
			{:else if chapter === 'chapter1' && frame.associationType === 'contextual'}
				<p>Shown here for historical context. It does not establish a response or verify the plotted connection.</p>

			{/if}
			{#if frame.textCredit}<p>{frame.textCredit}</p>{/if}
			{#if !frame.showImage && !frame.documentImages}<p>{frame.textStatus ?? 'Summary based on the linked source.'}</p>{/if}
			{#each frame.documentImages ?? [] as document (document.file)}<p>{document.caption} · {document.rights}</p>{/each}
			{#if frame.showImage}
				<p>{asset.credit}</p>
				<p>{asset.rightsBasis}</p>
			{/if}
			<nav class="evidence-sources" aria-label="Chapter sources">
				<a href={frame.sourceUrl} target="_blank" rel="noreferrer">Source for this evidence frame</a>
				{#each frame.additionalSources ?? [] as source (source.url)}<a href={source.url} target="_blank" rel="noreferrer">{source.label}</a>{/each}
				{#if !paperAnnotation}
					{#each copy.sources as source (source.url)}<a href={source.url} target="_blank" rel="noreferrer">{source.label}</a>{/each}
				{/if}
			</nav>
		</details>
	</section>
{/snippet}

{#snippet processDisclosure()}
	<aside id="network-process" class="process-note" aria-label="Process, source status, and credits">
		<h3>How to read the network</h3>
		<p>{networkReading}</p>
		<h3>Technical note</h3>
		{#each processCopy.paragraphs as paragraph (paragraph)}<p>{paragraph}</p>{/each}
		<nav class="evidence-sources" aria-label="Historical sources">
			<a href="https://www.archives.gov/research/census/1790" target="_blank" rel="noreferrer">Opening / NARA 1790 classification summary; no schedule image reproduced</a>
			{#each Object.values(chapterCopy).flatMap((copy) => copy.sources) as source (source.url)}<a href={source.url} target="_blank" rel="noreferrer">{source.label}</a>{/each}
		</nav>
	</aside>
{/snippet}

<style>
	.narrative-stage, .narrative-network { position: absolute; inset: 0; }
	.narrative-stage { container-type: size; }
	.narrative-network[inert] { pointer-events: none; }
	.narrative-stage[data-chapter="chapter1"] .narrative-network { contain: paint; }
	.narrative-caption { position: absolute; z-index: 4; left: 8%; top: 5%; max-width: 80%; color: var(--paper); }
	.narrative-caption h1, .narrative-caption h2 { margin: 4px 0; font: 400 clamp(18px, 3rem, 48px)/1.08 Georgia, serif; }
	.narrative-caption p { margin: 0; color: #b8c2bd; font: 500 12px/1.35 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: 0; }
	.chapter-three-title { top: auto; bottom: 15.5%; width: max-content; isolation: isolate; pointer-events: none; }
	.chapter-three-title::before { content: ""; position: absolute; z-index: -1; inset: -10px -18px; background: radial-gradient(ellipse at 48% 52%, #111315f2 0%, #111315dd 58%, #11131500 80%); }
	.chapter-three-title h1 { font-size: clamp(17.35px, 2.5626vw, 33.91px); max-width: 29ch; text-wrap: balance; text-shadow: 0 1px 4px #111315, 0 0 9px #111315; }
	.chapter-three-enter { animation: chapter-three-intro var(--chapter-title-duration) ease both; }
	.chapter-three-retiring { animation: chapter-three-fade 170ms ease-out reverse both; }
	.chapter-three-settled { top: 2.5%; bottom: auto; animation: chapter-three-fade 190ms ease-out both; }
	.chapter-three-settled h1 { max-width: min(24ch, 32vw); font-size: clamp(17.35px, 2.3261vw, 29.17px); }
	@keyframes chapter-three-intro { 0% { opacity: 0; } 12%, 100% { opacity: 1; } }
	@keyframes chapter-three-fade { from { opacity: 0; } to { opacity: 1; } }
	.chapter-enter { pointer-events: none; animation: chapter-title var(--chapter-title-duration, var(--chapter-enter)) ease both; }
	.chapter-live { pointer-events: none; }
	/* Same caption type as the chapter label, a step quieter; it sits under the chapter question. */
	.narrative-caption .network-hint, .chapter-menu > .network-hint { margin: 6px 0 0; color: #9aa59f; font: 400 12px/1.4 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: 0.01em; }
	.chapter-menu-exploring > .network-hint { margin: 0 0 4px; }
	/* Phones keep the drawn network behind the ending (no finale fade), so the actions need a dark edge to stay legible. */
	.lightweight-mobile-graphics .ending-caption .return-action { text-shadow: 0 0 6px #000, 0 0 12px #000, 0 1px 2px #000; }
	.ending-caption .ending-explore-note { grid-column: 1 / -1; margin: -2px 0 6px; padding-inline: 5px; color: #b8c2bd; font: 400 12px/1.4 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.opening-network-question {
		position: absolute;
		z-index: 3;
		transform: translate(-50%, -50%);
		width: max-content;
		max-width: 72%;
		padding: 1em 1.65em;
		isolation: isolate;
		margin: 0 auto;
		color: var(--paper);
		font: 400 clamp(10.5px, calc(2.25px + 2.7cqh), 19.5px)/1.15 Georgia, serif;
		text-align: center;
		text-wrap: balance;
		pointer-events: none;
		animation: opening-network-question var(--opening-question-fade) ease-out both;
	}
	.opening-network-question-text { margin: 0; }
	.opening-network-context { max-width: 55ch; margin: 10px auto 0; color: #c3cbc6; font: 400 clamp(12px, 1vw, 14px)/1.45 "Helvetica Neue", Helvetica, Arial, sans-serif; text-wrap: pretty; }
	.opening-network-question::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset: 0;
		border-radius: 2px;
		background: rgb(0 0 0 / .72);
		box-shadow: 0 0 5px 2px rgb(0 0 0 / .42);
	}
	@media (orientation: landscape) and (min-width: 700px) and (max-width: 1000px) and (max-height: 500px) {
		.opening-network-question { font-size: clamp(12px, calc(2.5px + 2.95cqh), 15px); }
	}
	@keyframes opening-network-question { from { opacity: 0; } to { opacity: 1; } }
	.motion-reduced .opening-network-question { animation: none; }
	.opening-handoff { position: absolute; z-index: 4; inset: 0; pointer-events: none; }
	.opening-handoff button { position: absolute; border: 0; min-height: 44px; background: #111315ed; color: var(--paper); cursor: pointer; pointer-events: auto; }
	.opening-next { top: 50%; right: max(2%, env(safe-area-inset-right)); transform: translateY(-50%); display: flex; align-items: center; gap: 14px; padding: 0 12px; font: 32px/1 Georgia, serif; }
	.opening-next-label { font: 12px/1.3 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .015em; }
	.opening-replay, .opening-motion { font: 400 14px/1.4 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .025em; }
	.opening-replay { left: max(4%, env(safe-area-inset-left)); bottom: max(2%, env(safe-area-inset-bottom)); padding: 0 10px; }
	.opening-motion { left: max(calc(4% + 145px), calc(env(safe-area-inset-left) + 145px)); bottom: max(2%, env(safe-area-inset-bottom)); padding: 0 10px; }
	.opening-first-handoff .opening-next.nga-navigation {
		left: min(calc(50% + min(41cqw, 72.889cqh) + 24px), calc(100% - 106px));
		right: auto;
		width: min(94px, calc(106px - env(safe-area-inset-right)));
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.opening-first-handoff .opening-next.nga-navigation { top: auto; bottom: 86px; left: auto; right: max(12px, env(safe-area-inset-right)); }
	}
	@media (orientation: landscape) and (max-height: 500px) {
		.opening-first-handoff .nga-navigation .opening-next-label { font-size: 12px; }
	}
	.opening-first-handoff .opening-next .opening-next-label { opacity: 0; animation: none; transition: opacity 350ms ease; }
	.opening-first-handoff .opening-next.opening-hint-visible .opening-next-label,
	.opening-first-handoff .opening-next:focus-visible .opening-next-label { opacity: 1; }
	@media (hover: hover) and (pointer: fine) {
		.opening-first-handoff .opening-next:hover .opening-next-label { opacity: 1; }
	}
	.motion-reduced .opening-first-handoff .opening-next .opening-next-label { transition: none; }
	@media (orientation: landscape) and (max-height: 500px) {
		.opening-replay { bottom: env(safe-area-inset-bottom); background: transparent; }
	}
	@media (hover: hover) and (pointer: fine) {
		.opening-next-label { opacity: 0; }
		.opening-next:not(:hover, :focus-visible) { background: transparent; }
		.opening-next:hover .opening-next-label, .opening-next:focus-visible .opening-next-label { opacity: 1; }
	}
	.opening-handoff .nga-navigation {
		top: calc(50% - 22px);
		right: max(clamp(12px, 1.65vw, 24px), calc(env(safe-area-inset-right) + 8px));
		transform: none;
		display: grid;
		grid-template-rows: 44px auto;
		justify-items: start;
		align-items: center;
		gap: 0;
		width: 94px;
		min-height: 88px;
		padding: 0 3px 6px 5px;
		background: transparent;
	}
	.nga-navigation .opening-next-label { font: 500 13px/1.18 "Helvetica Neue", Helvetica, Arial, sans-serif; text-align: left; }
	.nga-navigation .nga-chapter-number { display: block; margin-bottom: 3px; font-size: 11px; }
	.nga-navigation:is(:hover, :focus-visible, :active) { color: #f0d5a1; }
	.nga-navigation:focus-visible { outline: 0; box-shadow: inset 0 0 0 2px #f0d5a1; }
	@media (hover: none), (pointer: coarse) {
		.opening-handoff .opening-next { background: transparent; }
		.opening-next-label { text-shadow: 0 0 3px #111315, 0 0 8px #111315; animation: opening-destination-cue 2200ms ease-out both; }
	}
	@keyframes opening-destination-cue { 0%, 72% { opacity: 1; } 100% { opacity: 0; } }
	.motion-reduced .opening-next-label { animation-timing-function: steps(1, end); }
	.chapter-menu { position: absolute; z-index: 4; top: 4%; right: 3%; width: min(440px, 34%); padding: 10px 14px 12px; border-left: 1px solid var(--accent); background: #111315e8; color: var(--paper); }
	.chapter-menu > p { margin: 0 0 8px; color: var(--accent); font: 9px/1.4 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.chapter-menu > .network-provenance { margin: 8px 0 0; color: var(--muted); font-size: 11px; }
	.chapter-selection { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px 14px; }
	.chapter-selection button, .chapter-menu-actions button { min-width: 0; border: 0; border-bottom: 1px solid #53605a; padding: 6px 0; background: transparent; color: var(--paper); text-align: left; font: 10px/1.35 "Helvetica Neue", Helvetica, Arial, sans-serif; overflow-wrap: anywhere; cursor: pointer; }
	.chapter-menu-actions { display: flex; flex-wrap: wrap; gap: 8px 18px; margin-top: 8px; }
	.orientation-prompt { position: absolute; z-index: 20; inset: 0; width: auto; height: auto; max-width: none; max-height: none; margin: 0; border: 0; display: grid; align-content: center; justify-items: start; gap: 10px; padding: 8%; background: #111315f7; color: var(--paper); }
	.orientation-prompt p { margin: 0; color: var(--muted); font: 10px/1.5 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.orientation-prompt p:first-child { color: var(--accent); }
	.orientation-prompt h2 { max-width: 13em; margin: 0; font: 400 clamp(24px, 5vw, 42px)/1.08 Georgia, serif; }
	.orientation-prompt button { min-height: 44px; margin-top: 8px; border: 0; padding: 8px 0; background: transparent; color: var(--paper); text-decoration: underline; text-decoration-color: var(--accent); text-decoration-thickness: 1px; text-underline-offset: var(--text-underline-gap); cursor: pointer; }
		.line-focus-actions { position: absolute; z-index: 4; left: 3%; top: 3%; display: grid; gap: 4px; max-width: 290px; color: var(--paper); }
		.line-focus-actions p { margin: 0; color: var(--muted); font: 8px/1.4 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.ending-caption { z-index: 5; top: auto; bottom: 4%; pointer-events: none; }
	.narrative-stage[data-narrative-phase="ending"] { background: #000; }
	.finale { animation: finale-black var(--ending-fade) var(--ending-fade-start) ease-in-out both; }
	.ending-future-label {
		position: absolute;
		z-index: 1;
		inset: 6.5% 2.5% auto auto;
		margin: 0;
		color: #f3d397;
		font: 600 clamp(9px, 0.9vw, 14px)/1.3 "Helvetica Neue", Helvetica, Arial, sans-serif;
		text-align: right;
	}
	@keyframes finale-black { from { opacity: 1; } to { opacity: 0; } }
	.evidence-toggle { margin-top: 8px; border: 0; border-bottom: 1px solid #879191; padding: 5px 0; background: transparent; color: var(--paper); font-size: 10px; cursor: pointer; pointer-events: auto; }
	.located-evidence { position: absolute; z-index: 5; right: 4%; top: 18%; width: min(460px, 30%); height: 72%; max-height: 72%; display: grid; grid-template-rows: minmax(0, 1fr) auto; overflow: hidden; pointer-events: auto; background: #1a1c1b; padding: 12px; }
	/* The card is its own compositing layer, so the network's redraw (its lines dim as the card opens) cannot
	   blank the card's background for a frame. */
	.located-evidence { will-change: transform; }
	.located-evidence.direct-outgoing { opacity: 0; transition: opacity 220ms ease-out; pointer-events: none; }
	.located-evidence.chapter-one-annotation { top: 12%; right: 3%; width: min(470px, 30%); height: 76%; max-height: 76%; padding: 16px 18px; border-left: 2px solid #9a8d70; background: #e9e2d2; color: #29271f; }
	.chapter-one-annotation .selected-edge-note { margin: 0 0 7px; color: #6b6048; font: 8px/1.4 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.chapter-one-annotation .perspective-label { color: #625e52; }
	.chapter-one-annotation .association-label { color: #725e38; }
	.chapter-one-annotation .evidence-copy { padding: 8px 0; background: transparent; }
	.chapter-one-annotation .evidence-copy p { color: #302d26; font: 13px/1.5 Georgia, "Times New Roman", serif; }
	.chapter-one-annotation .source-provenance { margin-top: 8px; border-top: 1px solid #b6ad98; padding-top: 7px; color: #554f43; font: 9px/1.5 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.chapter-one-annotation .source-provenance summary { color: #655536; cursor: pointer; }
	.chapter-one-annotation .source-provenance p { margin: 7px 0; }
	.chapter-one-annotation .source-provenance a { color: #5d543f; text-underline-offset: var(--text-underline-gap); }
	.chapter-one-annotation .evidence-actions { background: #e9e2d2; }
	.chapter-one-annotation .evidence-actions button { color: #302d26; }
	.chapter-one-annotation .chapter-evidence, .chapter-one-annotation .documentary-summary, .chapter-one-annotation .text-evidence { color: #29271f; }
	.chapter-one-annotation .evidence-actions span { color: #554f43; }
	.chapter-one-annotation .documentary-summary { margin: 10px 0 0; line-height: 1.15; }
	.chapter-one-annotation .text-evidence { margin: 8px 0; font-size: 15px; line-height: 1.45; }
	.chapter-one-documents { display: grid; gap: 12px; margin: 12px 0; }
	.chapter-one-documents figure { margin: 0; }
	.chapter-one-documents img { display: block; width: 100%; height: auto; }
	.chapter-one-documents figcaption { margin-top: 6px; color: #4f4739; font: 12px/1.45 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.located-evidence.wong-annotation { background: #26221e; border-color: #b69269; }
	.wong-annotation .chapter-evidence, .wong-annotation .documentary-summary, .wong-annotation .text-evidence,
	.wong-annotation .evidence-copy p, .wong-annotation .evidence-actions button { color: #f6ead7; }
	.wong-annotation .selected-edge-note, .wong-annotation .perspective-label, .wong-annotation .association-label,
	.wong-annotation .source-provenance, .wong-annotation .source-provenance summary,
	.wong-annotation .source-provenance a, .wong-annotation .evidence-actions span,
	.wong-annotation .chapter-one-documents figcaption { color: #dcc5a6; }
	.wong-annotation .evidence-actions { background: #26221e; }
	.wong-annotation .documentary-summary { max-width: 22ch; font-size: clamp(21px, 2.1vw, 33px); }
	.wong-annotation .chapter-one-documents { justify-items: center; margin: 20px 0; }
	.wong-annotation .chapter-one-documents figure { width: min(100%, 280px); }
	.wong-annotation .chapter-one-documents img { max-height: 46dvh; object-fit: contain; }
	.wong-annotation .departure-detail { margin: 8px 0; }
	.wong-annotation .departure-detail figure { width: min(100%, 360px); }
	.wong-annotation .departure-detail img { max-height: 23dvh; }
	[data-chapter-one-frame="wong-kim-ark-decision"] .documentary-summary { margin-top: 15px; }
	[data-chapter-one-frame="wong-kim-ark-decision"] .text-evidence { border-left: 2px solid #b69269; padding: 3px 0 3px 12px; font-size: 17px; }
	[data-chapter-one-frame="wong-kim-ark-decision"] .chapter-one-documents figure { width: min(73%, 230px); }


	:global(.located-evidence.chapter-one-annotation .archive-artifact figcaption) { color: #625d52; }
	:global(.located-evidence.chapter-one-annotation .archive-detail-trigger) { color: #302d26; text-decoration-color: #96896d; }
	.located-evidence.chapter-two-evidence { top: 10%; right: 3%; width: min(510px, 35%); height: 83%; max-height: 83%; padding: 15px 20px; border-left: 1px solid #98886d; background: #1a1c1b; }
	.located-evidence.chapter-two-photograph { animation: chapter-two-context-arrive 700ms ease-out both; }
	@keyframes chapter-two-context-arrive { from { opacity: 0; } to { opacity: 1; } }
	.chapter-two-reading { padding-right: 4px; color: #f2ead8; }
	.chapter-two-reading h2 { margin: 0 0 8px; font: 400 clamp(21px, 2.3vw, 32px)/1.12 Georgia, serif; }
	.chapter-two-reading p { margin: 8px 0; font: 15px/1.4 Georgia, serif; }
	.chapter-two-context { margin-block: 16px; padding-top: 12px; border-top: 1px solid #726856; }
	.chapter-two-context h3 { margin: 0; font: 400 19px/1.2 Georgia, serif; }
	.chapter-two-reading .chapter-two-context-note, .chapter-two-context a { color: #ead5a4; font: 12px/1.45 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.chapter-two-source .evidence-sources { margin-top: 8px; font-size: inherit; }

	.chapter-two-instruction { margin: 12px 0; }
	.chapter-two-instruction img { display: block; width: 100%; }
	.chapter-two-instruction figcaption { margin-top: 6px; color: #d0c6b0; font: 12px/1.45 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.chapter-two-source { padding-top: 6px; border-top: 1px solid #726856; }
	.chapter-two-source a { color: #ead5a4; }
	.chapter-two-evidence .evidence-actions { margin-top: 5px; background: #1a1c1b; }
	.chapter-two-reading[data-chapter-two-shot="community"] :global(.archive-artifact img) { max-height: 44dvh; object-fit: contain; }
	@media (min-height: 501px) {
		.located-evidence.chapter-two-photograph { width: min(625px, 42%); }
		.chapter-two-photograph :global(.archive-image-trigger), .chapter-two-photograph :global(.archive-image-trigger img) { max-height: 53dvh; }
	}

	.chapter-two-reading[data-chapter-two-shot="absence"] h2 { margin-block: 16px; }
	.located-evidence.territorial-context { top: 12%; max-height: 78%; width: min(360px, 26%); }
	.camera-caption { position: absolute; z-index: 3; top: 3.5%; right: 4%; max-width: min(44%, 340px); margin: 0; color: #aab3af; text-align: right; font: 12px/1.35 "Helvetica Neue", Helvetica, Arial, sans-serif; text-shadow: 0 1px 4px #111315; pointer-events: none; }
	.evidence-actions { position: sticky; bottom: 0; background: #111315; display: flex; justify-content: space-between; gap: 12px; align-items: center; margin-top: 14px; }
	.evidence-actions button { pointer-events: auto; position: relative; z-index: 6; border: 0; border-bottom: 1px solid currentColor; padding: 8px 0; background: transparent; color: var(--paper); cursor: pointer; min-height: 44px; }
	.evidence-actions button:disabled { opacity: .3; cursor: default; }
	.evidence-actions span { color: var(--muted); font: 12px/1.4 "Helvetica Neue", Helvetica, Arial, sans-serif; font-variant-numeric: tabular-nums; }
	.documentary-summary { font: 400 22px/1.5 Georgia, serif; color: var(--paper); }
	.text-evidence { margin: 12px 0; font: 18px/1.5 Georgia, serif; color: var(--paper); }
	.perspective-label { margin: 0 0 6px; color: #c4d4cd; font: 400 14px/1.4 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .015em; }
	.visual-blocked { border-left: 1px solid #d6b473; padding-left: 8px; color: #d6b473; font: 10px/1.4 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.association-label { color: #d8c28e; margin: 0 0 8px; font: 400 10px/1.4 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.chapter-evidence { min-height: 0; overflow: auto; color: var(--paper); }
	.evidence-sources { color: #b7aa86; font: 400 12px/1.5 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.evidence-copy { background: #111315ed; padding: 8px 10px; }
	.evidence-copy p { margin: 0 0 8px; padding: 0; font: 11px/1.45 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.evidence-sources { display: grid; gap: 5px; }
	.evidence-sources a { width: fit-content; color: inherit; text-decoration-color: #b6a771; text-underline-offset: var(--text-underline-gap); pointer-events: auto; }
	.evidence-sources a:hover { color: var(--paper); }
	.process-note { position: absolute; z-index: 4; left: 8%; bottom: 18%; width: min(620px, 72%); max-height: 40%; overflow: auto; padding: 14px 18px; border-left: 1px solid var(--accent); background: #111315eb; color: var(--paper); }
	.process-note h3 { margin: 0 0 8px; font: 400 18px/1.1 Georgia, serif; }
	.process-note p { margin: 0 0 8px; color: #b7bfba; font: 11px/1.5 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.memory-pause { animation: hold-memory var(--chapter-memory) linear; }
	.return-action { border: 0; border-bottom: 1px solid currentColor; padding: 5px 0; color: var(--paper); background: transparent; cursor: pointer; pointer-events: auto; }

	.return-action { display: block; margin-top: 10px; font-size: 12px; }
	@keyframes chapter-title { 0% { opacity: 0; } 15%, 100% { opacity: 1; } }
	@keyframes hold-memory { from { opacity: 0; } to { opacity: 1; } }
	@media (max-width: 800px) {
		.orientation-prompt { padding: 9%; }
		.orientation-prompt h2 { font-size: 28px; }
		.narrative-stage.chapter-one-annotation-open { display: flex; flex-direction: column; overflow: hidden; }
		.narrative-stage.chapter-one-annotation-open .narrative-network { position: relative; inset: auto; flex: 0 0 42dvh; height: 42dvh; min-height: 0; }
		.narrative-stage.chapter-one-annotation-open .located-evidence.chapter-one-annotation { position: relative; inset: auto; flex: 1 1 auto; width: 100%; height: auto; min-height: 0; max-height: none; padding: 10px 12px; }
		.narrative-caption { top: 4%; left: 5%; max-width: 90%; }
		.narrative-caption h1, .narrative-caption h2 { font-size: 18px; }
		.narrative-caption p { font-size: 12px; line-height: 1.4; }

		.chapter-menu { top: max(8px, env(safe-area-inset-top)); left: 4%; right: 4%; width: auto; padding: 7px 10px; }
		.chapter-menu > p { margin-bottom: 4px; }
		.chapter-selection { gap: 2px 12px; }
		.chapter-selection button, .chapter-menu-actions button { padding: 5px 0; font-size: 12px; }
		.chapter-menu-actions { margin-top: 3px; }
		.located-evidence, .located-evidence.territorial-context { left: 5%; top: 42%; width: 90%; max-height: 43%; }
		.process-note { left: 5%; bottom: 18%; width: 90%; max-height: 58%; }
	}
	@media (orientation: landscape) and (max-height: 500px) {
		.narrative-stage[data-mobile-presentation="landscape-first"].chapter-one-annotation-open { display: block; overflow: hidden; }
		.narrative-stage[data-mobile-presentation="landscape-first"][data-chapter="chapter1"] .narrative-network { position: absolute; inset: 0; height: auto; overflow: hidden; }
		.narrative-stage[data-mobile-presentation="landscape-first"][data-chapter="chapter1"] .narrative-network :global(.network-svg) { width: 100%; height: 100%; }
		.narrative-stage[data-mobile-presentation="landscape-first"].chapter-one-annotation-open .located-evidence.chapter-one-annotation { position: absolute; inset: 0 0 0 47.5%; width: auto; max-width: none; height: 100%; min-width: 0; max-height: 100%; padding: 7px 10px; }
		.narrative-stage[data-mobile-presentation="landscape-first"].chapter-one-annotation-open .chapter-one-annotation .evidence-actions { margin-top: 3px; gap: 8px; }
		.chapter-one-annotation .evidence-actions button { font-size: 13px; padding-block: 4px; }
		.chapter-one-annotation .selected-edge-note { margin-bottom: 3px; }
		.chapter-one-annotation .documentary-summary { margin-top: 5px; }
		.chapter-one-annotation .chapter-one-documents { margin-block: 7px; }
		.wong-annotation .departure-detail { float: left; width: 42%; margin: 7px 12px 6px 0; }
		.wong-annotation .departure-detail img { max-height: 25dvh; }
		.wong-annotation .source-provenance { clear: both; }
		[data-chapter-one-frame="wong-kim-ark-decision"] .chapter-one-documents img { max-height: 32dvh; }
	}
	@media (orientation: landscape) and (max-height: 500px) {
		.narrative-stage[data-mobile-presentation="portrait-adaptation"].chapter-one-annotation-open .located-evidence.chapter-one-annotation { top: 4%; right: 3%; width: min(250px, 30%); height: 92%; max-height: 92%; padding: 8px 10px; }
	}
	@media (orientation: landscape) and (max-height: 500px) {
		.narrative-stage[data-chapter="chapter2"] .narrative-network :global(.network-svg) { width: 100%; height: 100%; }
		.narrative-stage .located-evidence.chapter-two-evidence { position: absolute; inset: 0 0 0 auto; width: min(49%, 440px); min-width: min(310px, 52%); height: 100%; max-height: 100%; padding: 8px 12px; }

		.chapter-two-evidence .evidence-actions button { font-size: 13px; }
		.chapter-two-reading p { font-size: 14px; }
	}
	@media (orientation: landscape) and (max-height: 500px) {
		[data-chapter="chapter3"] .located-evidence, [data-chapter="chapter4"] .located-evidence {
			inset: 0 0 0 auto;
			width: min(49%, 440px);
			height: 100%;
			max-height: 100%;
			padding: 8px 12px;
		}
		[data-chapter="chapter3"] .documentary-summary, [data-chapter="chapter4"] .documentary-summary { margin: 8px 0; line-height: 1.2; }
		[data-chapter="chapter3"] .located-evidence :global(.archive-image-trigger),
		[data-chapter="chapter3"] .located-evidence :global(.archive-image-trigger img) { max-height: 28dvh; }
		[data-chapter="chapter3"] .evidence-sources, [data-chapter="chapter4"] .evidence-sources { font-size: 11px; }
		.ending-caption { top: auto; bottom: 4%; }
		.process-note { bottom: 24%; max-height: 56%; }
	}
	/* November interface: ruled index, with an endpoint on each actionable row. */
	.chapter-menu { padding: 16px; }
	.chapter-menu > p { font-size: 11px; }
	.chapter-menu > .network-provenance { margin-top: 12px; color: #c2cbc5; font-size: 12px; line-height: 1.45; }
	.chapter-selection { gap: 0 16px; }
	.chapter-selection button { border-bottom: 1px solid #53605a; }
	.chapter-menu-actions { gap: 0 16px; margin-top: 8px; }
	.ending-caption { border-left: 1px solid #716849; padding-left: 16px; }
	.ending-caption .return-action { margin: 0; font-size: 15px; }
	.located-evidence { --control-accent: #ead5a4; }
	.chapter-one-annotation { --control-accent: #6b4c1c; }
	.wong-annotation { --control-accent: #f3d397; }
	.evidence-actions { gap: 6px; }
	.evidence-actions span { white-space: nowrap; font-size: 11px; }
	:is(.chapter-selection, .chapter-menu-actions, .evidence-actions, .ending-caption) button,
	.evidence-toggle, .line-focus-actions button {
		position: relative;
		min-height: 44px;
		min-width: 44px;
		padding: 6px 3px 6px 22px;
		font: 500 13px/1.3 "Helvetica Neue", Helvetica, Arial, sans-serif;
		letter-spacing: .015em;
		text-align: left;
	}
	:is(.evidence-actions, .ending-caption, .line-focus-actions) button,
	.evidence-toggle { border-bottom: 0; }

	:is(.chapter-selection, .chapter-menu-actions, .evidence-actions, .ending-caption, .line-focus-actions) button::before,
	.evidence-toggle::before {
		content: "";
		position: absolute;
		top: 50%;
		left: 3px;
		width: 12px;
		border-top: 1px solid currentColor;
		opacity: .58;
	}
	:is(.chapter-selection, .chapter-menu-actions, .evidence-actions, .ending-caption, .line-focus-actions) button::after,
	.evidence-toggle::after {
		content: "";
		position: absolute;
		top: calc(50% - 2px);
		left: 13px;
		width: 4px;
		height: 4px;
		border: 1px solid currentColor;
		border-radius: 50%;
		background: transparent;
	}
	:is(.chapter-selection, .chapter-menu-actions, .evidence-actions, .ending-caption, .line-focus-actions) button,
	.evidence-toggle { -webkit-tap-highlight-color: transparent; }
	:is(.chapter-selection, .chapter-menu-actions, .evidence-actions, .ending-caption, .line-focus-actions) button:focus-visible,
	.evidence-toggle:focus-visible, .source-provenance summary:focus-visible,
	.chapter-two-source summary:focus-visible { outline: 2px solid var(--control-accent, var(--accent)); outline-offset: 2px; }
	:is(.chapter-selection, .chapter-menu-actions, .evidence-actions, .ending-caption, .line-focus-actions) button:not(:disabled):is(:active, :focus-visible)::before,
	.evidence-toggle:is(:active, :focus-visible)::before {
		opacity: 1;
		border-color: var(--control-accent, var(--accent));
		border-width: 2px;
	}
	:is(.chapter-selection, .chapter-menu-actions, .evidence-actions, .ending-caption, .line-focus-actions) button:not(:disabled):is(:active, :focus-visible)::after,
	.evidence-toggle:is(:active, :focus-visible)::after {
		background: var(--control-accent, var(--accent));
	}
	.quiet-focus :is(button, summary, a):focus-visible { outline: none; }
	.quiet-focus .nga-navigation:focus-visible { box-shadow: none; }
	.quiet-focus :is(.chapter-selection, .chapter-menu-actions, .evidence-actions, .ending-caption, .line-focus-actions) button:focus-visible:not(:active, :hover)::before,
	.quiet-focus .evidence-toggle:focus-visible:not(:active, :hover)::before { opacity: .58; border-color: currentColor; border-width: 1px; }
	.quiet-focus :is(.chapter-selection, .chapter-menu-actions, .evidence-actions, .ending-caption, .line-focus-actions) button:focus-visible:not(:active, :hover)::after,
	.quiet-focus .evidence-toggle:focus-visible:not(:active, :hover)::after { background: transparent; }
	@media (hover: hover) {
		:is(.chapter-selection, .chapter-menu-actions, .evidence-actions, .ending-caption, .line-focus-actions) button:not(:disabled):hover::before,
		.evidence-toggle:hover::before { opacity: 1; border-color: var(--control-accent, var(--accent)); }
		:is(.chapter-selection, .chapter-menu-actions, .evidence-actions, .ending-caption, .line-focus-actions) button:not(:disabled):hover::after,
		.evidence-toggle:hover::after { border-color: var(--control-accent, var(--accent)); }
	}
	.chapter-evidence .source-provenance, .chapter-evidence .chapter-two-source {
		margin: 8px 0 0;
		padding: 8px 0 0;
		border-top: 1px solid #726856;
		font: 400 12px/1.5 "Helvetica Neue", Helvetica, Arial, sans-serif;
	}
	.chapter-evidence :is(.source-provenance, .chapter-two-source) summary { min-height: 44px; padding-block: 12px; font: 300 14px/1.4 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .015em; cursor: pointer; }
	.chapter-evidence :is(.source-provenance, .chapter-two-source) :is(p, li, a) { font: 400 13px/1.5 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .005em; }
	.source-provenance .evidence-sources { font-size: inherit; }
	@media (orientation: landscape) and (max-height: 500px) {
		.chapter-menu { top: 16px; right: 18px; left: auto; width: min(376px, 57%); }
		.chapter-evidence :is(h2, .documentary-summary) { font-size: 22px; }
		.chapter-one-annotation .text-evidence { font: 15px/1.4 Georgia, serif; }
		.ending-caption .return-action { font-size: 14px; }
	}
	.opening-title { position: absolute; z-index: 3; left: 5%; bottom: 8%; max-width: min(85%, 540px); pointer-events: none; color: var(--paper); text-shadow: 0 1px 6px #111315, 0 0 14px #111315; animation: opening-title 2850ms 300ms both; }
	.combined-opening .opening-title { animation: combined-opening-title 4200ms 250ms both; }
	.opening-title h1 { margin: 0 0 5px; font: 400 clamp(28px, 4vw, 58px)/1.08 Georgia, serif; }
	.opening-title p { margin: 0; font: 15px/1.4 Georgia, serif; }
	@keyframes combined-opening-title { 0%, 100% { opacity: 0; } 9%, 84% { opacity: 1; } }
	@keyframes opening-title { 0%, 100% { opacity: 0; } 20%, 63% { opacity: 1; } }
	.located-evidence { grid-template-rows: minmax(0, 1fr) auto; }
	.located-evidence:has(:global(.evidence-footer[data-has-overflow])) { row-gap: 6px; }
	.evidence-footer:global(:not([data-has-overflow])) .evidence-scroll-hint { display: none; }
	.evidence-scroll-hint { display: flex; align-items: center; gap: 7px; margin: 0; padding-top: 5px; border-top: 1px solid currentColor; color: #c2cbc5; font: 400 13px/1.4 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .045em; }
	.scroll-chevron { display: inline-flex; align-items: center; }
	.scroll-chevron .control-chevron { width: 12px; height: 16px; transform: rotate(90deg); }
	.evidence-footer:global([data-has-overflow]:not([data-can-scroll])) .evidence-scroll-hint { visibility: hidden; }
	[data-evidence-frame="1930-enumerator-rules"] .chapter-evidence :is(.evidence-copy, .source-provenance) { border: 0; }
	[data-evidence-frame="1930-enumerator-rules"] .source-provenance summary { text-decoration: underline; text-underline-offset: var(--text-underline-gap); }
	[data-evidence-frame="1930-enumerator-rules"] .evidence-scroll-hint { border: 0; }
	.chapter-one-annotation .evidence-scroll-hint { color: #645434; }
	.wong-annotation .evidence-scroll-hint { color: #dcc5a6; }
	.chapter-one-annotation:not(.wong-annotation) :global(.archive-image-trigger.field-detail) { min-height: 105px; }
	@media (orientation: landscape) and (max-height: 500px) {
		.opening-title { bottom: 13%; max-width: 60%; }
		.chapter-three-title:not(.chapter-three-settled) { bottom: 15%; }
		.chapter-three-title h1, [data-chapter="chapter4"] .chapter-enter h1 {
			font-size: clamp(17.35px, 2.878vw, 22.87px);
		}
		.chapter-three-settled h1 { max-width: min(33ch, 49vw); font-size: 17.35px; }
		[data-chapter="chapter4"] .chapter-enter { top: 4%; max-width: 72%; }
		[data-chapter="chapter4"] .chapter-enter p:last-child { max-width: 34ch; }
	}
	.motion-reduced :is(.chapter-enter, .chapter-three-title, .memory-pause, .located-evidence.chapter-two-photograph, .finale) { animation: none; opacity: 1; translate: none; }
	.control-chevron { display: block; flex: 0 0 auto; }
	.chevron-back { transform: scaleX(-1); }
	.chevron-opening { width: 24px; height: 32px; }
	:is(.evidence-actions, .ending-caption) button { padding: 0 5px; background: transparent; }
	:is(.evidence-actions, .ending-caption) button::before,
	:is(.evidence-actions, .ending-caption) button::after { content: none; }
	.directional-action { display: inline-flex; align-items: center; gap: 5px; }
	.quiet-action, .chapter-evidence details summary { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: var(--text-underline-gap); text-decoration-color: color-mix(in srgb, currentColor 65%, transparent); }
	.quiet-action:is(:hover, :active), .chapter-evidence summary:is(:hover, :active) { text-decoration-color: currentColor; }
	.evidence-actions { border-top: 1px solid color-mix(in srgb, var(--control-accent) 45%, transparent); }
	.evidence-actions button:not(:disabled):active { background: #323534; }
	.chapter-one-annotation:not(.wong-annotation) .evidence-actions button:not(:disabled):active { background: #d0c2a5; }
	@media (hover: hover) and (pointer: fine) {
		.evidence-actions button:not(:disabled):hover { background: #232627; color: #f0d5a1; }
		.chapter-one-annotation:not(.wong-annotation) .evidence-actions button:not(:disabled):hover { background: #ddd3be; color: #654618; }
	}
	.chapter-evidence details summary { display: block; width: fit-content; max-width: 100%; margin-left: auto; padding-inline: 0; text-align: right; list-style: none; -webkit-tap-highlight-color: transparent; }
	.chapter-evidence details summary:active { background: #323534; }
	.chapter-one-annotation:not(.wong-annotation) details summary:active { background: #d0c2a5; }
	.chapter-evidence details summary::-webkit-details-marker { display: none; }
	.chapter-evidence details .source-hide, .chapter-evidence details[open] .source-show { display: none; }
	.chapter-evidence details[open] .source-hide { display: inline; }
	.chapter-evidence details[open] summary { color: #c8c0ab; }
	.chapter-one-annotation:not(.wong-annotation) details[open] summary { color: #625846; }
	.ending-caption { display: grid; left: auto; right: 4%; grid-template-columns: max-content max-content; column-gap: 16px; border-left: 0; padding: 0; }
	.ending-caption .ending-explore { grid-column: 1 / -1; justify-self: start; }
	.ending-caption .return-action { font: 500 13px/1.3 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.ending-caption .return-action:is(:hover, :active) { color: #f0d5a1; }
	@media (orientation: landscape) and (max-height: 500px) {
		.ending-caption { top: 56%; left: auto; right: max(20px, env(safe-area-inset-right)); bottom: auto; grid-template-columns: max-content; justify-items: start; row-gap: 6px; }
		.ending-caption .ending-explore { justify-self: start; }
		.ending-caption .quiet-action:last-child { justify-self: end; }
		.ending-caption .quiet-action { font-size: 14px; }
		.evidence-actions { gap: 3px; }
	}

	.chapter-enter, .chapter-live { top: 1.8%; }
	.narrative-caption.chapter-enter h1, .narrative-caption.chapter-live h2 { max-width: 34ch; font-size: clamp(17.35px, 2.405vw, 30.75px); text-wrap: balance; text-shadow: 0 1px 8px #111315, 0 0 14px #111315; }

	.narrative-stage .evidence-toggle::before, .narrative-stage .evidence-toggle::after,
	.explore-chapter-row .chapter-selection button::before, .explore-chapter-row .chapter-selection button::after,
	.chapter-menu .chapter-menu-actions button::before, .chapter-menu .chapter-menu-actions button::after { content: none; }
	.narrative-stage .evidence-toggle,
	.chapter-menu .chapter-menu-actions button { padding-inline: 6px; }
	.nga-navigation .chevron-opening { animation: opening-invitation 520ms ease-in-out both; }
	@keyframes opening-invitation { 50% { transform: translateX(4px); } }
	.ending-card { position: absolute; z-index: 5; top: 16%; left: 5%; box-sizing: border-box; width: min(600px, 49%); padding: 24px 28px; border-left: 1px solid #a78c62; background: #171a19ed; color: #eeeae1; pointer-events: none; }
	.ending-title h1 { margin: 8px 0 18px; font: 400 clamp(27px, 3vw, 40px)/1.12 Georgia, serif; text-wrap: balance; }
	.ending-title p, .ending-author { margin: 0; color: #b8c2bd; font: 400 13px/1.45 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.ending-honor { margin-top: 22px; padding-top: 15px; border-top: 1px solid #6f746d; color: #b8c2bd; }
	.ending-honor p { margin: 0 0 7px; font: 400 12px/1.45 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.ending-honor p:last-child { margin-bottom: 0; }
	.ending-honor .ending-honor-title { margin-bottom: 10px; font-size: 13px; font-weight: 600; }
	@media (orientation: landscape) and (max-height: 500px) {
		.ending-card { top: 8%; left: max(18px, env(safe-area-inset-left)); width: min(370px, 45%); padding: 12px 15px; }
		.ending-title h1 { margin: 5px 0 10px; font-size: clamp(21px, 3vw, 27px); }
		.ending-author { font-size: 11px; }
		.ending-honor { margin-top: 10px; padding-top: 8px; }
		.ending-honor p { margin-bottom: 4px; font-size: 10px; line-height: 1.35; }
		.ending-honor .ending-honor-title { margin-bottom: 5px; font-size: 11px; }
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.ending-card { top: max(24px, env(safe-area-inset-top)); left: 5%; width: 90%; padding: 18px 20px; }
		.ending-title h1 { font-size: clamp(27px, 8vw, 38px); }
		.narrative-stage[data-narrative-phase="ending"] .ending-caption { top: auto; bottom: max(24px, env(safe-area-inset-bottom)); left: 5%; right: auto; width: 90%; height: auto; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 22px; }
		.ending-caption :is(.ending-explore, .ending-explore-note) { flex-basis: 100%; }
	}
	.reading-note { margin-block: 14px; padding-inline-start: 9px; border-inline-start: 1px solid #938566; font-size: 12px; }
	.reading-note a { color: var(--accent); }
	/* Minimum 24px touch target (WCAG 2.5.8) for inline source links. */
	.evidence-sources a, .chapter-two-source > a, .chapter-two-context a, .reading-note a { display: inline-flex; align-items: center; min-height: 24px; }
	.chapter-menu-exploring { top: 2%; left: auto; right: 4%; width: max-content; max-width: min(620px, 92%); border: 0; padding: 0; background: transparent; display: flex; flex-direction: column; gap: 5px; }
	.chapter-menu-exploring > .network-provenance { margin: 0; max-width: 62ch; color: #b8c2bd; font: 400 12px/1.45 "Helvetica Neue", Helvetica, Arial, sans-serif; text-align: left; }
	.chapter-menu-exploring .chapter-menu-actions { width: 100%; margin: 0; justify-content: space-between; gap: 12px; }
	.chapter-menu-exploring .chapter-menu-actions button { padding-inline: 0; }
	.explore-chapter-row { position: absolute; z-index: 4; left: 4%; right: 4%; bottom: max(12px, env(safe-area-inset-bottom)); pointer-events: auto; }
	.explore-chapter-row .chapter-selection { display: flex; width: 100%; align-items: center; justify-content: space-between; gap: 8px; }
	.explore-chapter-row .chapter-selection button { display: flex; flex: 0 0 auto; align-items: center; gap: 7px; min-height: 40px; border: 0; padding: 4px 0; font-size: 15px; font-weight: 400; white-space: nowrap; overflow-wrap: normal; }
	@media (max-width: 900px) {
		.chapter-menu-exploring { width: min(520px, 88%); }
		.chapter-menu-exploring > .network-provenance { max-width: none; font-size: 12px; }
		.chapter-menu-exploring .chapter-menu-actions button { min-height: 36px; padding: 4px 0; font-size: 12px; }
		.explore-chapter-row { overflow-x: auto; scrollbar-width: thin; }
		.explore-chapter-row .chapter-selection button { min-height: 40px; padding: 4px 0; font-size: 12px; }
	}
	@media (orientation: landscape) and (max-height: 500px) {
		.full-explore .narrative-network :global(.network-svg) { transform: scaleY(.9); transform-origin: 50% 90px; }
	}
	@media (orientation: portrait) and (max-width: 800px) {
		.full-explore .narrative-network { bottom: 56px; }
		.narrative-stage .located-evidence.chapter-two-evidence { inset: auto 0 0; width: 100%; min-width: 0; height: 58dvh; max-height: 58dvh; box-sizing: border-box; padding: 12px 14px; border-left: 0; border-top: 1px solid #98886d; }
	}
	@media (max-width: 500px) {
		.chapter-menu-exploring { left: auto; max-width: 92%; }
		.chapter-menu-exploring > .network-provenance { font-size: 12px; }
		.explore-chapter-row .chapter-selection { min-width: 740px; }
	}
	.motion-reduced .nga-navigation .chevron-opening { animation: none; }

	.narrative-stage[data-chapter]:not([data-chapter="opening"])[data-narrative-phase="explore"] :global(.category-focus-panel) {
		top: auto;
		bottom: 16%;
		width: min(410px, 45%);
	}
	.narrative-stage[data-chapter]:not([data-chapter="opening"])[data-narrative-phase="explore"] :global(.category-focus-panel.focus-locked) { pointer-events: auto; }
	@media (orientation: landscape) and (max-height: 500px) {
		.narrative-caption.chapter-enter h1, .narrative-caption.chapter-live h2 { max-width: min(72vw, 55ch); font-size: 16.56px; }
		.chapter-enter { top: 3%; }
		.chapter-live { top: 2.5%; }
	}


	.narrative-stage.compact-landscape[data-mobile-presentation="landscape-first"] .located-evidence[data-evidence-beat] {
		inset: max(8px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom)) 50%;
		width: auto;
		min-width: 0;
		height: auto;
		max-height: none;
		padding: 9px 12px;
	}
	.compact-landscape .chapter-evidence {
		overscroll-behavior: contain;
		touch-action: pan-y;
		scroll-padding-block: 6px;
	}
	.compact-landscape .chapter-evidence :is(.evidence-copy p, .historical-evidence, .text-evidence) { font-size: 15px; line-height: 1.4; }
	.compact-landscape .chapter-evidence :is(.source-provenance, .chapter-two-source) :is(p, li, a) { font-size: 13px; line-height: 1.5; }
	.compact-landscape .chapter-evidence :is(.source-provenance, .chapter-two-source) summary { font-size: 13px; }
	.compact-landscape .located-evidence .evidence-actions button { min-width: 54px; padding-inline: 8px; font-size: 13px; }
	.compact-landscape .evidence-actions .evidence-primary {
		border-bottom: 0;
		background: #e7d7ad;
		color: #211e16;
	}
	.compact-landscape .evidence-actions .evidence-primary:active { background: #ccbb92; color: #211e16; }
	.mobile-reading-heading {
		position: absolute;
		z-index: 3;
		top: max(8px, env(safe-area-inset-top));
		left: max(14px, env(safe-area-inset-left));
		right: 52%;
		pointer-events: none;
		text-shadow: 0 1px 5px #111315, 0 1px 12px #111315;
	}
	.mobile-reading-heading p { margin: 0 0 3px; color: var(--muted); font: 11px/1.25 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.mobile-reading-heading h2 { margin: 0; max-width: 34ch; font: 400 14.11px/1.15 Georgia, serif; text-wrap: balance; }
	.compact-landscape .camera-caption { top: max(18px, env(safe-area-inset-top)); right: max(18px, env(safe-area-inset-right)); color: var(--paper); font-size: 13px; }
	.compact-landscape :global(.category-label:is(.evidence-label, .reading-endpoint)),
	.compact-landscape :global(.year-label.evidence-label),
	.compact-landscape :global(.origin-endpoint :is(.category-label, .year-label)) {
		font-size: 32px !important;
		font-weight: 650;
		paint-order: stroke;
		stroke: #111315;
		stroke-width: 4;
	}
	/* Separate adjacent reading labels while their nodes and ticks stay fixed. */
	.compact-landscape :global([data-year-id="year-1980"].origin-endpoint .year-label),
	.compact-landscape:has([data-evidence-frame="1930-enumerator-rules"]) :global([data-year-id="year-1930"] .year-label) {
		transform: translateY(35px);
	}
	.compact-landscape:has([data-evidence-frame="island-census-scope"]) :global([data-category-id="guamanian-or-chamorro"] .category-label) {
		transform: translateY(-35px);
	}
	.compact-landscape .opening-skip { right: max(18px, env(safe-area-inset-right)); bottom: max(12px, env(safe-area-inset-bottom)); min-height: 44px; }
	.compact-landscape .opening-replay { left: max(18px, env(safe-area-inset-left)); bottom: max(8px, env(safe-area-inset-bottom)); }
	.compact-landscape .opening-handoff .opening-next { right: max(12px, env(safe-area-inset-right)); }
	.compact-landscape .narrative-caption:is(.chapter-enter, .chapter-live, .chapter-three-settled) { left: max(18px, env(safe-area-inset-left)); }
	.compact-landscape .chapter-menu-exploring { left: auto; right: max(18px, env(safe-area-inset-right)); width: min(520px, 62%); }

	@font-face {
		font-family: 'Source Serif 4';
		src: url('../assets/fonts/SourceSerif4-Latin.woff2') format('woff2');
		font-weight: 380 450;
		font-style: normal;
		font-display: swap;
	}
	.located-evidence .chapter-evidence p.evidence-narrative {
		font-family: 'Source Serif 4', Georgia, 'Times New Roman', serif;
		font-size: 15px;
		line-height: 1.45;
		font-weight: 380;
		font-optical-sizing: none;
		font-variation-settings: 'opsz' 13;
	}
	/* Keep the three documentary cues quiet and consistent above the serif title. */
	.chapter-evidence > :is(.selected-edge-note, .perspective-label, .association-label) {
		margin: 0 0 4px;
		font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
		font-size: 12px;
		font-weight: 400;
		line-height: 1.4;
		letter-spacing: 0;
	}
	.chapter-evidence > .selected-edge-note { color: #aeb7b1; }
	.chapter-evidence > :is(.perspective-label, .association-label) { color: #d8c28e; }
	.chapter-one-annotation .chapter-evidence > .selected-edge-note { color: #716a5b; }
	.chapter-one-annotation .chapter-evidence > .perspective-label { color: #756343; font-size: 14px; font-weight: 400; }
	.chapter-two-evidence .chapter-evidence > .perspective-label { color: #d8c28e; font-size: 14px; font-weight: 400; letter-spacing: .015em; }
	.wong-annotation .chapter-evidence > .selected-edge-note { color: #aeb7b1; }
	.wong-annotation .chapter-evidence > .perspective-label { color: #d8c28e; font-size: 14px; font-weight: 400; }
	.located-evidence.wong-annotation .chapter-evidence > .association-label { color: #d8c28e; margin-bottom: 10px; }
	.chapter-one-annotation .chapter-evidence > .association-label { color: #756343; margin-bottom: 8px; }
	.chapter-one-annotation .chapter-evidence .source-provenance summary {
		font: 300 14px/1.4 "Helvetica Neue", Helvetica, Arial, sans-serif;
		letter-spacing: .015em;
		color: #675536;
	}
	.located-evidence.wong-annotation .chapter-evidence .source-provenance :is(summary, a) { color: #dbc5a0; }
	@media (orientation: landscape) and (max-height: 500px) {
		.compact-landscape .chapter-one-annotation .chapter-evidence .source-provenance summary { font-size: 13px; }
	}

	/* One archival reading surface across Wong Kim Ark and Chapters 2–4. */
	.located-evidence.archive-dark { background: #26221e; border-left: 1px solid #b69269; color: #f6ead7; }
	.located-evidence.archive-dark :is(.chapter-evidence, .documentary-summary, .text-evidence, .evidence-copy p) { color: #f6ead7; }
	.located-evidence.archive-dark .evidence-copy { background: transparent; padding-inline: 0; }
	.located-evidence.archive-dark .evidence-actions { background: #26221e; }
	.located-evidence.archive-dark .chapter-evidence :is(.source-provenance, .chapter-two-source) :is(summary, a) { color: #dbc5a0; }

	.located-evidence .chapter-evidence > .perspective-label { font-size: 15px; font-weight: 300; line-height: 1.4; letter-spacing: .015em; margin-bottom: 6px; }
	@media (orientation: landscape) and (max-height: 500px) {
		.compact-landscape .located-evidence .chapter-evidence > .perspective-label { font-size: 13px; }
	}

	@media (min-width: 700px) {
		.narrative-stage[data-chapter="chapter1"] .chapter-live {
			display: grid;
			width: min(84%, 900px);
			grid-template-columns: minmax(0, 1fr) max-content;
			column-gap: 24px;
		}
		.narrative-stage[data-chapter="chapter1"] .chapter-live :is(p, h2) { grid-column: 1; }
		.narrative-stage[data-chapter="chapter1"] .chapter-live .evidence-toggle {
			grid-column: 2;
			grid-row: 1 / 3;
			justify-self: end;
			align-self: start;
			margin-top: 0;
			white-space: nowrap;
		}
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.narrative-stage[data-narrative-phase="ending"] .ending-future-label {
			inset: auto 5% 26% 5%;
			text-align: left;
		}
	}

	/* Keep ending credits and the expanded method in one readable layout. */
	.narrative-stage[data-narrative-phase="ending"] .ending-title p { color: #d9bf83; }
	.narrative-stage[data-narrative-phase="ending"] .ending-author { color: #eeeae1; }
	.narrative-stage[data-narrative-phase="ending"] .process-note { border-left-color: #a78c62; }
	@media (min-width: 801px) {
		.narrative-stage[data-narrative-phase="ending"] .process-note {
			box-sizing: border-box;
			top: 16%;
			bottom: 18%;
			left: calc(5% + min(600px, 49%) + 24px);
			right: 5%;
			width: auto;
			max-height: none;
		}
	}
	@media (max-width: 800px) and (orientation: landscape) {
		.narrative-stage[data-narrative-phase="ending"] .process-note {
			box-sizing: border-box;
			top: 8%;
			bottom: 24%;
			left: 50%;
			right: 3%;
			width: auto;
			max-height: none;
		}
	}
	@media (max-width: 600px) and (orientation: portrait) {
		.narrative-stage[data-narrative-phase="ending"] .process-note {
			box-sizing: border-box;
			top: 46%;
			bottom: 31%;
			left: 5%;
			right: 5%;
			width: auto;
			max-height: none;
		}
	}

	.ending-card { max-height: 72%; overflow-y: auto; pointer-events: auto; }
	.ending-introduction { margin-top: 18px; }
	.ending-introduction h2 { margin: 0 0 10px; color: #eeeae1; font: 400 18px/1.2 'Source Serif 4', Georgia, serif; }
	.ending-introduction p { margin: 0 0 9px; color: #d0d4ce; font: 400 13px/1.45 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.ending-introduction p:last-child { margin-bottom: 0; }
	@media (max-width: 600px) and (orientation: portrait) {
		.ending-card { max-height: 63%; }
		.narrative-stage[data-narrative-phase="ending"]:has(.process-note) .ending-card { visibility: hidden; }
		.narrative-stage[data-narrative-phase="ending"] .process-note { top: max(24px, env(safe-area-inset-top)); }
	}
</style>
