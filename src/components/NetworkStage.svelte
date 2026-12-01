<script lang="ts">
	import OpeningWorld from './OpeningWorld.svelte';
	import { openingCamera, openingLineTiming } from '../config/openingCamera';
	import { onDestroy, tick } from 'svelte';
	import {
		categories,
		edges as sourceScriptEdges,
		displayEdges,
		rawDrawRecords,
		sourceIslandAnchors,
		sourceIslandCategoryLinks,
		years,
	} from '../data/sourceDerived2024';
	import { createNetworkLayout, type LayoutPresetId } from '../layout';
	import { motion, visual } from '../config/phase1';
	import { chapterOneEmphasis, chapterTwoMotion, endingMotion, mobileEndingMotion, narrativeMotion, narrativeVisual, revealRole, type Chapter } from '../config/narrative';
	import { territorialArcTimings } from '../config/territorialMotion';
	import { chapterThreeEvidenceRoutes } from '../config/chapterThreeEvidenceCues';
	import { censusYearContext } from '../data/censusYearContext';
	import type { EvidenceAssociation } from '../data/evidenceAssociations';
	import { mexican1930Context, type EvidenceFrame } from '../data/evidenceFrames';
	import { landscapeReadingCamera, chapterOneLineCamera, chapterTwoFocusEdge, chapterTwoLineCamera, evidenceCameraBox, islandOpeningCamera, type CameraBox } from '../networkCamera';

	// Whole source edges assigned once for the Opening. These crossings avoid the portrait's
	// face and inscription, the 1930 heading, and the 2000 question.
	const openingForegroundEdges = new Set([
		'edge-chinese-year-1900',
		'edge-samoan-year-1980',
		'edge-indian-year-1890',
	]);
	// The iPhone already uses a reduced-load SVG path. Keep that proven path
	// while testing layer-based camera movement on desktop browsers.
	const useLayerCamera = typeof navigator === 'undefined' || !/iPhone|iPad|iPod/i.test(navigator.userAgent);

	type EffectMode = 'network' | 'chapter1';
	type Target = { kind: 'category' | 'edge'; id: string };

	export let selectedEdgeId = '';
	export let effectMode: EffectMode = 'network';
	export let layoutPreset: LayoutPresetId = 'A';
	export let artworkView = false;
	export let landscapeChapterOneReading = false;
	export let diffuseGradient = false;
	export let onSelect: (edgeId: string) => void = () => {};
	export let chapter: Chapter | undefined = undefined;
	export let chapterEntering = false;
	export let interactionEnabled = true;
	export let reducedMotion = false;
	export let ending = false;
	export let openingActive = false;
	export let openingCameraActive = false;
	export let onOpeningHold: () => void = () => {};
	export let onOpeningSettled: () => void = () => {};
	export let onOpeningAssetError: () => void = () => {};
	export let openingHandoffActive = false;
	export let onOpeningNetworkCenter: (x: number, y: number) => void = () => {};
	let openingViewport: CameraBox | undefined;
	let openingDisplayedViewport: CameraBox | undefined;
	let openingTransform = 'none';
	let handoffViewport: CameraBox | undefined;
	let handoffResize: ResizeObserver | undefined;
	$: watchOpeningHandoff(svg, openingHandoffActive, networkLayout);

	function openingWideViewport(width: number, height: number): CameraBox {
		const ratio = width / height || 16 / 9;
		const naturalWidth = Math.max(1920, 1080 * ratio);
		// Match the Opening control's 106px reserve and 24px graph gap.
		const rightOfCenter = Math.max(width * 0.2, width / 2 - 130);
		const wideWidth = Math.max(naturalWidth, 1920 * 0.41 * width / rightOfCenter);
		const wideHeight = wideWidth / ratio;
		const x = (1920 - wideWidth) / 2;
		const y = (1080 - wideHeight) / 2;
		if (width >= 700 && width <= 1000 && height <= 500 && width > height) {
			// Grow into the left margin while leaving space for the arrow and Replay.
			const zoom = 1.085;
			const right = Math.max(...Object.values(networkLayout.categoryPoints).map(point => point.x));
			const bottom = networkLayout.yearPoints['year-2020'].y;
			const replayClearance = 10 * wideHeight / (height * zoom);
			return [right - (right - x) / zoom, bottom - (bottom - y) / zoom + replayClearance, wideWidth / zoom, wideHeight / zoom];
		}
		return [x, y, wideWidth, wideHeight];
	}

	function watchOpeningHandoff(element: SVGSVGElement, active: boolean, layout: typeof networkLayout) {
		handoffResize?.disconnect();
		handoffViewport = undefined;
		if (!active || !element) return;
		const points = [...Object.values(layout.categoryPoints), ...years
			.filter(({ role }) => role !== 'speculative-marker')
			.map(({ id }) => layout.yearPoints[id])];
		const centerX = (Math.min(...points.map(point => point.x)) + Math.max(...points.map(point => point.x))) / 2;
		const centerY = (Math.min(...points.map(point => point.y)) + Math.max(...points.map(point => point.y))) / 2;
		const fit = () => {
			const { width, height } = element.getBoundingClientRect();
			handoffViewport = openingWideViewport(width, height);
			const [x, y, viewWidth, viewHeight] = handoffViewport;
			onOpeningNetworkCenter((centerX - x) / viewWidth * 100, (centerY - y) / viewHeight * 100);
		};
		fit();
		handoffResize = new ResizeObserver(fit);
		handoffResize.observe(element);
	}
	onDestroy(() => handoffResize?.disconnect());
	$: openingCameraActive && svg ? runOpeningCamera(svg) : stopOpeningCamera();

	let openingRequest = 0;
	let openingTimer: ReturnType<typeof setTimeout>;
	let openingResize: ResizeObserver | undefined;

	function stopOpeningCamera() {
		cancelAnimationFrame(openingRequest);
		clearTimeout(openingTimer);
		openingResize?.disconnect();
		openingResize = undefined;
		openingViewport = undefined;
		openingDisplayedViewport = undefined;
		openingTransform = 'none';
	}

	function runOpeningCamera(element: SVGSVGElement) {
		const started = performance.now();
		let start: CameraBox;
		let end: CameraBox;
		// Run the camera on the same clock as the archive images and line growth (their CSS animations),
		// not on wall time: a slow startup delays the CSS animations, and a wall-clock camera then pulled
		// back while the images were still showing. The portrait's animation starts with OpeningWorld.
		// The portrait animation ends at 9.1 s, before the pull-back, so it only fixes where the shared timeline began.
		let timelineStart: number | undefined;
		function elapsedNow() {
			if (timelineStart === undefined) {
				const time = element.querySelector('.opening-world [data-detail="portrait"]')?.getAnimations()[0]?.currentTime;
				if (typeof time === 'number' && time > 0) timelineStart = performance.now() - time;
			}
			return performance.now() - (timelineStart ?? started);
		}

		function renderAt(elapsed: number) {
			const progress = Math.min(1, Math.max(0, (elapsed - openingCamera.pullbackStartMs) / (openingCamera.pullbackEndMs - openingCamera.pullbackStartMs)));
			const eased = progress * progress * (3 - 2 * progress);
			openingViewport = start.map((value, index) => value + (end[index] - value) * eased) as CameraBox;
			if (useLayerCamera) {
				// Keep the viewport fixed while the assembled world moves as one layer.
				const scale = start[2] / openingViewport[2];
				openingTransform = `translate(${start[0] - openingViewport[0] * scale}px, ${start[1] - openingViewport[1] * scale}px) scale(${scale})`;
			} else openingDisplayedViewport = openingViewport;
		}

		function fit() {
			const { width, height } = element.getBoundingClientRect();
			const closeHeight = openingCamera.closeWidth / (width / height || 16 / 9);
			start = [openingCamera.centerX - openingCamera.closeWidth / 2, openingCamera.centerY - closeHeight / 2, openingCamera.closeWidth, closeHeight];
			end = openingWideViewport(width, height);
			openingDisplayedViewport = start;
			renderAt(elapsedNow());
		}

		function pullback() {
			const elapsed = elapsedNow();
			if (elapsed < openingCamera.pullbackStartMs) {
				openingRequest = requestAnimationFrame(pullback);
				return;
			}
			renderAt(elapsed);
			if (elapsed < openingCamera.pullbackEndMs) {
				openingRequest = requestAnimationFrame(pullback);
				return;
			}
			openingDisplayedViewport = end;
			openingTransform = 'none';
			onOpeningHold();
			openingTimer = setTimeout(onOpeningSettled, openingCamera.finishMs - openingCamera.pullbackEndMs);
		}

		fit();
		openingResize = new ResizeObserver(fit);
		openingResize.observe(element);
		openingRequest = requestAnimationFrame(pullback);
	}

	export let evidenceAssociation: EvidenceAssociation | undefined = undefined;
	export let evidenceLocated = false;
	export let evidenceExamining = false;
	export let evidenceTrace = false;
	export let hideFocusPanel = false;
	export let edgeEvidenceFrames: readonly EvidenceFrame[] = [];
	export let onEvidenceOpen: (referenceId?: string, edgeId?: string) => void = () => {};
	export let openingHover = false;
	export let cameraDestination: EvidenceFrame | undefined = undefined;
	export let cameraFrame: EvidenceFrame | undefined = undefined;
	export let directEvidenceMove = false;
	export let cameraEdgeId: string | undefined = undefined;
	export let chapterOneGuideReturning = false;
	export let chapterThreeRelayStarted = false;
	export let chapterThreePreviewFrame: EvidenceFrame | undefined = undefined;
	export let lightweightChapterTwo = false;
	export let lightweightEnding = false;
	export let indianNamingCueActive = false;
	$: territorialRoutes = chapter === 'chapter3' && (cameraFrame || chapterThreePreviewFrame) ? chapterThreeEvidenceRoutes[(cameraFrame ?? chapterThreePreviewFrame)!.frameId] ?? [] : [];
	$: emphasizedIslands = new Set(territorialRoutes.map(({ island }) => island));
	$: emphasizedCategories = new Set(territorialRoutes.map(({ category }) => category));
	$: territorialEdgeIds = new Set(sourceIslandCategoryLinks
		.filter(link => territorialRoutes.some(route => route.island === link.islandLabel && route.category === link.categoryId))
		.flatMap(link => link.categoryYearEdgeIds));
	$: chapterFourReading = chapter === 'chapter4' && evidenceLocated && !evidenceTrace;
	const islandCategoryIds = new Set(sourceIslandCategoryLinks.map(({ categoryId }) => categoryId));

	function evidenceCameraDuration(frame?: EvidenceFrame) {
		if (frame?.cameraComposition === 'island-boundary') return 1300;
		if (frame?.cameraComposition === 'year-comparison') return 800;
		return 1100;
	}
	export let outgoingFrame: EvidenceFrame | undefined = undefined;
	let chapterTwoAbsenceSettled = false;
	$: readingFrame = cameraFrame ?? outgoingFrame;
	$: readingEdge = cameraEdgeId ? displayEdges.find(({ id }) => id === cameraEdgeId) : undefined;
	export let islandShot: 'origins' | 'incoming' | 'network' | undefined = undefined;
	export let onCameraSettled: () => void = () => {};
	// Interaction hint: while demoActive, one line of the current chapter shows its normal hover look
	// (lowest priority, below any real hover, focus or selection). onInteract fires on the visitor's first real
	// hover, keyboard focus or selection so the hint can retire.
	export let demoActive = false;
	export let onInteract: () => void = () => {};
	let cameraBox: CameraBox = [0, 0, 1920, 1080];
	// Hold the SVG viewport steady for pans. Moving the world as one layer avoids
	// asking the browser to rasterize every line against a new viewBox each frame.
	let displayedCameraBox: CameraBox = cameraBox;
	let panTransform = 'none';
	let cameraWorld: SVGGElement;
	let cameraRequest = 0;
	let cameraTargetKey = '';
	let chapterTwoAbsenceCameraDelay = chapterTwoMotion.cameraMs;
	let cameraSettleTimer: ReturnType<typeof setTimeout>;
	$: moveCamera(networkLayout, cameraDestination ?? cameraFrame, reducedMotion, islandShot, ending, cameraEdgeId, directEvidenceMove);
	onDestroy(() => {
		stopOpeningCamera();
		cancelAnimationFrame(cameraRequest);
		clearTimeout(cameraSettleTimer);
	});

	function moveCamera(layout: typeof networkLayout, frame: EvidenceFrame | undefined, reduced: boolean, shot?: 'origins' | 'incoming' | 'network', speculativeFuture = false, edgeId?: string, direct = false) {
		const desktopTarget = shot ? islandOpeningCamera(layout, shot) : speculativeFuture && !frame ? [0, 0, 2380, layout.stage.height] as CameraBox : evidenceCameraBox(layout, frame, edgeId);
		const mobileReading = svg && frame && landscapeChapterOneReading && window.matchMedia('(orientation: landscape) and (max-height: 500px)').matches;
		const target = mobileReading
			? landscapeReadingCamera(layout, frame, desktopTarget, svg.clientWidth, svg.clientHeight, edgeId)
			: desktopTarget;
		const key = `${shot ?? edgeId ?? frame?.chapterTwoShot ?? frame?.frameId ?? 'wide'}:${target.join(' ')}:${reduced}:${direct}`;
		if (key === cameraTargetKey) return;
		cameraTargetKey = key;
		cancelAnimationFrame(cameraRequest);
		clearTimeout(cameraSettleTimer);
		const start = [...cameraBox];
		// A direct entry to 1980 can follow its own line into the shared frame.
		const targetLine = chapterTwoFocusEdge(cameraFrame?.chapterTwoShot ?? frame?.chapterTwoShot);
		const lineEntry = direct ? undefined : edgeId ? chapterOneLineCamera(layout, edgeId, 0.02) : targetLine ? chapterTwoLineCamera(layout, targetLine, desktopTarget) : undefined;
		const sameScale = [target, ...(lineEntry ? [lineEntry] : [])].every(box =>
			Math.abs(box[2] - start[2]) < 0.01 && Math.abs(box[3] - start[3]) < 0.01);
		// Move the SVG world as one layer. On iOS, retain the established viewBox
		// path for zooms, but use the layer for fixed-scale pans as well.
		const layerCamera = !reduced && !openingCameraActive && !openingHandoffActive && (useLayerCamera || sameScale);
		// A layer move keeps the current viewBox as its base and only changes the transform, before, during
		// and after the move. Changing the viewBox makes the browser discard and redraw every network tile,
		// which showed as lines and the card flickering at the end of each pan. Other moves (reduced motion,
		// iOS zooms) still set the viewBox directly, starting from the actual current position.
		if (!layerCamera) {
			displayedCameraBox = cameraBox;
			panTransform = 'none';
		}
		chapterTwoAbsenceSettled = false;
		if (reduced) {
			cameraBox = target;
			displayedCameraBox = target;
			chapterTwoAbsenceSettled = frame?.chapterTwoShot === 'absence';
			queueMicrotask(onCameraSettled);
			return;
		}
		const chineseJourney = edgeId === chapterOneEmphasis.archiveEdgeId;
		const categoryHoldEnd = chapterOneEmphasis.archiveCategoryApproachMs + chapterOneEmphasis.archiveCategoryHoldMs;
		const chapterTwoJourney = Boolean(targetLine && lineEntry);
		const approachMs = chapterTwoJourney ? chapterTwoMotion.categoryApproachMs : chapterOneEmphasis.archiveCategoryApproachMs;
		const holdEnd = chapterTwoJourney ? approachMs + chapterTwoMotion.categoryHoldMs : categoryHoldEnd;
		const started = performance.now();
		const samePosition = frame?.chapterTwoShot && start.every((value, index) => Math.abs(value - target[index]) < 0.01);
		if (frame?.chapterTwoShot === 'absence') chapterTwoAbsenceCameraDelay = samePosition ? 0 : chapterTwoMotion.cameraMs;
		const duration = chineseJourney ? categoryHoldEnd + chapterOneEmphasis.archiveCameraMs : chapterTwoJourney ? holdEnd + chapterTwoMotion.cameraMs : samePosition ? 0 : frame?.chapterTwoShot ? chapterTwoMotion.cameraMs : lineEntry ? chapterOneEmphasis.archiveCameraMs : shot === 'origins' ? 0 : shot === 'incoming' ? 2400 : shot === 'network' ? 1500 : evidenceCameraDuration(frame);
		function displayCamera() {
			if (layerCamera) {
				const base = displayedCameraBox;
				const scale = base[2] / cameraBox[2];
				panTransform = `translate(${base[0] - cameraBox[0] * scale}px, ${base[1] - cameraBox[1] * scale}px) scale(${scale})`;
			} else displayedCameraBox = cameraBox;
		}
		if (samePosition) {
			cameraBox = target;
			if (layerCamera) displayCamera(); else displayedCameraBox = target;
			if (frame?.chapterTwoShot === 'absence') { chapterTwoAbsenceSettled = true; cameraSettleTimer = setTimeout(onCameraSettled, chapterTwoMotion.absenceDecayMs + chapterTwoMotion.absenceHoldMs); }
			else if (frame?.chapterTwoShot === 'community') cameraSettleTimer = setTimeout(onCameraSettled, chapterTwoMotion.communityContextMs);
			else queueMicrotask(onCameraSettled);
			return;
		}
		if (duration === 0) { cameraBox = target; if (layerCamera) displayCamera(); else displayedCameraBox = target; return; }
		function step(now: number) {
			const elapsed = now - started;
			const progress = Math.min(1, elapsed / duration);
			const eased = progress * progress * (3 - 2 * progress);
			if ((chineseJourney || chapterTwoJourney) && lineEntry) {
				const travelling = elapsed >= holdEnd;
				const p = Math.min(1, travelling ? (elapsed - holdEnd) / (duration - holdEnd) : elapsed / approachMs);
				const ease = p * p * (3 - 2 * p);
				const from = travelling ? lineEntry : start;
				const to = travelling ? target : lineEntry;
				cameraBox = to.map((value, index) => from[index] + (value - from[index]) * ease) as CameraBox;
			} else if (lineEntry && eased >= 0.4) {
				const alongLine = (eased - 0.4) / 0.6;
				cameraBox = target.map((value, index) => lineEntry[index] + (value - lineEntry[index]) * alongLine) as CameraBox;
			} else {
				const destination = lineEntry ?? target;
				const approach = lineEntry ? eased / 0.4 : eased;
				cameraBox = destination.map((value, index) => start[index] + (value - start[index]) * approach) as CameraBox;
			}
			displayCamera();
			if (progress < 1) {
				cameraRequest = requestAnimationFrame(step);
				return;
			}
			cameraBox = target;
			if (layerCamera) displayCamera();
			else {
				displayedCameraBox = target;
				panTransform = 'none';
			}
			if (frame?.chapterTwoShot === 'absence') { chapterTwoAbsenceSettled = true; cameraSettleTimer = setTimeout(onCameraSettled, chapterTwoMotion.absenceDecayMs + chapterTwoMotion.absenceHoldMs); }
			else if (lineEntry) cameraSettleTimer = setTimeout(onCameraSettled, chapterTwoJourney ? chapterTwoMotion.raceSettleMs : chapterOneEmphasis.archiveSettleMs);
			else onCameraSettled();
		}
		cameraRequest = requestAnimationFrame(step);
	}
	export let narrativePhase: 'overview' | 'enter' | 'explore' | 'line-focus' | 'continue' | 'ending' | undefined = undefined;

	const categoryById = Object.fromEntries(categories.map((category) => [category.id, category]));
	const yearById = Object.fromEntries(years.map((year) => [year.id, year]));
	const rawDrawById = Object.fromEntries(rawDrawRecords.map((record) => [record.id, record]));
	const phase2EdgeIds = new Set(sourceScriptEdges
		.filter((edge) => edge.rawDrawRecordIds.some((id) => rawDrawById[id]?.phase === chapterOneEmphasis.scriptPhase))
		.map(({ id }) => id));
	const phase2CategoryIds = new Set(sourceScriptEdges
		.filter((edge) => phase2EdgeIds.has(edge.id) && edge.categoryId !== 'mixed-black')
		.map(({ categoryId }) => categoryId));
	const phase3CategoryIds = [...new Set(sourceScriptEdges
		.filter((edge) => edge.rawDrawRecordIds.some((id) => rawDrawById[id]?.phase === 3))
		.map(({ categoryId }) => categoryId))];
	const edges = displayEdges;
	const chapterOneEdges = new Set(edges.filter((edge) => phase2EdgeIds.has(edge.id) ||
		(edge.categoryId === chapterOneEmphasis.exhibitionCategory && edge.provenance === 'prior physical exhibition mapping')).map(({ id }) => id));
	const chapterEdges: Record<Chapter, Set<string>> = {
		opening: new Set(sourceScriptEdges.filter((edge) => edge.rawDrawRecordIds.some((id) => rawDrawById[id]?.phase === 1)).map(({ id }) => id)),
		chapter1: chapterOneEdges,
		chapter2: new Set(sourceScriptEdges.filter((edge) => edge.rawDrawRecordIds.some((id) => rawDrawById[id]?.phase === 3)).map(({ id }) => id)),
		chapter3: new Set(sourceScriptEdges.filter((edge) => edge.rawDrawRecordIds.some((id) => rawDrawById[id]?.phase === 4)).map(({ id }) => id)),
		chapter4: new Set(sourceScriptEdges.filter((edge) => edge.rawDrawRecordIds.some((id) => rawDrawById[id]?.phase === 5)).map(({ id }) => id)),
	};
	const chapterCategories = Object.fromEntries(Object.entries(chapterEdges).map(([key, ids]) => [
		key,
		new Set(edges.filter(({ id }) => ids.has(id)).map(({ categoryId }) => categoryId)),
	])) as Record<Chapter, Set<string>>;
	const chapterYears = Object.fromEntries(Object.entries(chapterEdges).map(([key, ids]) => [
		key,
		new Set(edges.filter(({ id }) => ids.has(id)).map(({ yearId }) => yearId)),
	])) as Record<Chapter, Set<string>>;
	const islandArrivalByEdgeId = new Map<string, number>();
	sourceIslandCategoryLinks.forEach((link, index) => {
		for (const edgeId of link.categoryYearEdgeIds) {
			islandArrivalByEdgeId.set(edgeId, territorialArcTimings[index].arrival);
		}
	});
	const imaginedCategoryCount = mobileEndingMotion.branchCount;
	const imaginedBranchStaggerMs = endingMotion.branchStaggerMs;
	const imaginedBranchDrawMs = endingMotion.branchDrawMs;
	// On small screens, let the camera settle before the speculative strokes begin.
	// A shorter draw and wider stagger keep fewer strokes repainting at once.
	const mobileFutureStartMs = mobileEndingMotion.futureStartMs;
	const mobileBranchStaggerMs = mobileEndingMotion.branchStaggerMs;
	const mobileBranchDrawMs = mobileEndingMotion.branchDrawMs;
	$: futureRevealMs = lightweightEnding && !reducedMotion ? mobileFutureStartMs : 0;
	const imaginedCategories = Array.from({ length: imaginedCategoryCount }, (_, index) => index);
	const diffuseGlowWidths = [8, 7, 6, 5, 4, 3, 2];
	const chapterOneGlowWidths = [8, 5.5, 3];
	const chapterOneGlowAlpha = [0.22, 0.29, 0.40];
	const edgeById = new Map(edges.map((edge) => [edge.id, edge]));
	let pointerPreview: Target | undefined;
	let touchEdge: Target | undefined;
	let keyboardPreview: Target | undefined;
	let svg: SVGSVGElement;
	let selectedCategoryId = '';
	let networkLayout = createNetworkLayout(categories.map(({ id }) => id), years, layoutPreset);
	// Each new visual key (chapter, or Opening state) used to remount the whole network inside {#key}, which
	// rebuilt ~900 SVG elements and froze the screen for over a second on every chapter entry. The network now
	// stays mounted; replayNetworkEntrance gives the same visual reset a remount gave: CSS animations restart
	// from time 0 and transitions triggered by the switch finish instantly, as they would on fresh elements.
	let replayedVisualKey: string | undefined;
	$: replayNetworkEntrance(chapterVisualKey);
	async function replayNetworkEntrance(key: string) {
		const first = replayedVisualKey === undefined;
		if (key === replayedVisualKey) return;
		replayedVisualKey = key;
		if (first) return;
		await tick();
		if (!cameraWorld || replayedVisualKey !== key) return;
		for (const animation of cameraWorld.getAnimations({ subtree: true })) {
			if (animation instanceof CSSTransition) animation.finish();
			else if (animation instanceof CSSAnimation) animation.currentTime = 0;
		}
	}
	$: chapterVisualKey = chapter === 'chapter2' && narrativePhase === 'continue' ? 'chapter2:continue' : chapter && chapter !== 'opening' ? chapter : `${chapter ?? 'network'}:${narrativePhase ?? 'review'}:${openingActive}:${openingCameraActive}`;
	$: activeInteractionEnabled = narrativePhase ? narrativePhase === 'explore' || narrativePhase === 'line-focus' || narrativePhase === 'ending' : interactionEnabled;
	$: activeChapterEntering = narrativePhase ? narrativePhase === 'enter' : chapterEntering;
	$: chapterOneEffectActive = chapter === 'chapter1' || effectMode === 'chapter1';
	$: chapterOneHaloReceding = chapter === 'chapter2' && narrativePhase === 'continue' && !reducedMotion;
	$: networkLayout = createNetworkLayout(categories.map(({ id }) => id), years, layoutPreset);
	$: activeEdges = edges;
	$: activeCategories = categories;
	$: activeYears = years;
	$: originReading = chapter === 'chapter2' && (readingFrame?.chapterTwoShot === 'sample' || readingFrame?.chapterTwoShot === 'origin');
	$: originFocus = originReading ? edges.find(edge => edge.id === chapterTwoFocusEdge(readingFrame?.chapterTwoShot)) : undefined;
	$: if (selectedEdgeId) selectedCategoryId = '';
	$: selection = selectedEdgeId ? { kind: 'edge', id: selectedEdgeId } : selectedCategoryId ? { kind: 'category', id: selectedCategoryId } : undefined;
	const demoEdgePreference: Partial<Record<Chapter, string>> = { chapter1: chapterOneEmphasis.archiveEdgeId, chapter2: 'edge-mexican-year-1930', chapter3: 'edge-hawaiian-year-1900' };
	$: demoEdgeId = demoActive && activeInteractionEnabled && chapter && chapter !== 'opening' ? demoEdgeFor(chapter) : undefined;
	function demoEdgeFor(current: Chapter) {
		const preferred = demoEdgePreference[current];
		if (preferred && chapterEdges[current].has(preferred) && edgeById.has(preferred)) return preferred;
		return [...chapterEdges[current]].find((id) => edgeById.has(id) && chapterRole(rolesForEdge(id), current) === 'current');
	}
	$: inspected = cameraEdgeId ? { kind: 'edge' as const, id: cameraEdgeId } : selection ?? pointerPreview ?? keyboardPreview ?? (demoEdgeId ? { kind: 'edge' as const, id: demoEdgeId } : undefined);
	$: visualFocusLocked = Boolean(selection || cameraEdgeId);
	$: inspectedEdge = inspected?.kind === 'edge' ? edgeById.get(inspected.id) : undefined;
	$: inspectedCategoryId = inspected?.kind === 'category' ? inspected.id : '';
	$: inspectedCategory = categories.find(({ id }) => id === inspectedCategoryId);
	$: inspectedCategoryEdges = inspectedCategory ? edges.filter(({ categoryId }) => categoryId === inspectedCategory.id) : [];
	$: inspectedScriptEdgeCount = inspectedCategoryEdges.filter(({ provenance }) => provenance !== 'prior physical exhibition mapping').length;
	$: inspectedExhibitionEdgeCount = inspectedCategoryEdges.length - inspectedScriptEdgeCount;
	$: inspectedConnectedYears = inspectedCategoryEdges.slice().sort((left, right) => Number(yearById[left.yearId].year) - Number(yearById[right.yearId].year));
	$: inspectedYearIds = new Set(inspectedEdge ? [inspectedEdge.yearId] : inspectedCategoryEdges.map(({ yearId }) => yearId));
	$: panelCategory = inspectedEdge ? categoryById[inspectedEdge.categoryId] : inspectedCategory;
	$: inspectedYearContext = inspectedEdge ? censusYearContext[Number(yearById[inspectedEdge.yearId].year)] : undefined;
	$: focusedEdgeFrame = inspectedEdge && edgeEvidenceFrames.find((frame) =>
		(inspectedEdge.id === chapterOneEmphasis.archiveEdgeId && frame.frameId === '1930-color') ||
		frame.relatedEdgeIds.includes(inspectedEdge.id) ||
		(frame.relatedYearIds.includes(inspectedEdge.yearId) && frame.relatedCategoryIds.includes(inspectedEdge.categoryId))
	);
	$: mexicanContextSelected = focusedEdgeFrame?.frameId === mexican1930Context.frameId;
	$: focusHasCategoryEvidence = Boolean(inspectedCategoryId && evidenceAssociation?.relatedCategoryIds.includes(inspectedCategoryId));
	$: if (!activeInteractionEnabled && !openingHover) clear();
	function chapterRole(emphasis: readonly Chapter[], current: Chapter, phase = narrativePhase) {
		const role = revealRole(emphasis, current);
		const handingOff = phase ? phase === 'continue' : !interactionEnabled && !chapterEntering;
		return handingOff && role === 'current' ? 'unrevealed' : role;
	}

	function rolesForEdge(edgeId: string): Chapter[] {
		return (Object.keys(chapterEdges) as Chapter[]).filter((key) => chapterEdges[key].has(edgeId));
	}

	function targetAt(event: MouseEvent, retainPreview = false): Target | undefined {
		if (!activeInteractionEnabled && !openingHover) return;
		if (!(event.target instanceof Element)) return;
		const category = event.target.closest<SVGGElement>('[data-category-id]');
		if (category?.dataset.categoryId) return openingHover ? undefined : { kind: 'category', id: category.dataset.categoryId };

		const hit = event.target.closest<SVGLineElement>('.edge-hit');
		const transform = cameraWorld?.getScreenCTM();
		const touch = event instanceof PointerEvent && event.pointerType === 'touch';
		if (!transform || (touch && !hit)) return;
		const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse());
		// Screen-space radius stays usable at every zoom level. An exact hit is
		// no longer required, but nearby, unrelated strokes never capture a click.
		const scale = Math.hypot(transform.a, transform.b) || 1;
		const limit = (touch ? 14 : 9) / scale;
		let nearestId = '';
		let nearestDistance = Infinity;
		let previousDistance = Infinity;
		for (const edge of edges) {
			if (chapter && chapter !== 'opening' && chapterRole(rolesForEdge(edge.id), chapter) !== 'current') continue;
			const start = networkLayout.categoryPoints[edge.categoryId];
			const end = networkLayout.yearPoints[edge.yearId];
			const dx = end.x - start.x;
			const dy = end.y - start.y;
			const fraction = ((point.x - start.x) * dx + (point.y - start.y) * dy) / (dx * dx + dy * dy);
			if (fraction < 0 || fraction > 1) continue;
			const distance = Math.abs((point.x - start.x) * dy - (point.y - start.y) * dx) / Math.hypot(dx, dy);
			if (distance > limit) continue;
			if (pointerPreview?.kind === 'edge' && pointerPreview.id === edge.id) previousDistance = distance;
			if (distance < nearestDistance) {
				nearestDistance = distance;
				nearestId = edge.id;
			}
		}
		if (retainPreview && pointerPreview && previousDistance <= nearestDistance + 2 / scale && previousDistance < Infinity) return pointerPreview;
		return nearestId ? { kind: 'edge', id: nearestId } : undefined;
	}

	function previewPointer(event: PointerEvent) {
		if (event.pointerType === 'touch') return;
		const next = targetAt(event, true);
		if (next?.id !== pointerPreview?.id || next?.kind !== pointerPreview?.kind) pointerPreview = next;
		if (next) onInteract();
	}

	function selectNearbyPointer(event: PointerEvent) {
		if (event.pointerType === 'touch' || !(event.target instanceof Element) || event.target.closest('.edge-hit, [data-category-id], .evidence-year-hit, .evidence-reference')) return;
		const target = targetAt(event);
		if (target?.kind === 'edge') lock(target);
	}

	function previewKeyboard(event: FocusEvent, target: Target) {
		if (event.currentTarget instanceof Element && event.currentTarget.matches(':focus-visible')) {
			pointerPreview = undefined;
			keyboardPreview = target;
			onInteract();
		}
	}

	function lock(target: Target) {
		if (!activeInteractionEnabled) return;
		onInteract();
		pointerPreview = undefined;
		keyboardPreview = undefined;
		selectedCategoryId = target.kind === 'category' ? target.id : '';
		onSelect(target.kind === 'edge' ? target.id : '');
	}

	function clickEdge(event: MouseEvent, edgeId: string) {
		if (!activeInteractionEnabled) return;
		const fromTouch = event instanceof PointerEvent && event.pointerType === 'touch';
		const target = fromTouch ? touchEdge ?? targetAt(event) : event.detail === 0 ? { kind: 'edge' as const, id: edgeId } : targetAt(event);
		touchEdge = undefined;
		if (target?.kind !== 'edge') return;
		svg.querySelector<SVGLineElement>(`[data-edge-id="${CSS.escape(target.id)}"]`)?.focus({ preventScroll: true });
		lock(target);
	}

	function clear() {
		pointerPreview = undefined;
		keyboardPreview = undefined;
		selectedCategoryId = '';
		onSelect('');
	}

	function activate(event: KeyboardEvent, target: Target) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		lock(target);
	}

</script>

<svelte:window onkeydowncapture={(event) => { if (event.key === 'Escape' && inspected && !cameraEdgeId) clear(); }} />

{#if !cameraEdgeId && !hideFocusPanel && !openingHover}<div class="network-focus-anchor">{@render focusPanel()}</div>{/if}

<svg
	bind:this={svg}
	tabindex="-1"
	class="network-svg"
	class:reference-preset={layoutPreset === 'A'}
	class:web-preset={layoutPreset === 'B'}
	class:chapter-entering={activeChapterEntering}
	class:chapter1-growing={chapter === 'chapter1' && activeChapterEntering && !reducedMotion}
	class:narrative-reveal={Boolean(chapter)}
	class:chapter-color-shuffle={chapter === 'chapter2'}
	class:chapter-territorial={chapter === 'chapter3'}
	class:territorial-reading={territorialRoutes.length > 0}
	style:--territorial-transfer={chapter === 'chapter3' ? evidenceCameraDuration(cameraDestination ?? cameraFrame) + 'ms' : undefined}
	class:chapter-speculative={chapter === 'chapter4'}
	data-opening-network={openingActive ? 'source-edges' : undefined}
	viewBox={(openingDisplayedViewport ?? handoffViewport ?? displayedCameraBox).join(' ')}
	class:opening-close={openingCameraActive}
	class:island-intro={chapter === 'chapter3' && islandShot === 'origins' && activeChapterEntering}
	data-camera-frame={islandShot ?? cameraFrame?.frameId ?? 'wide'}
	role="group"
	onpointermove={previewPointer}
	onpointerup={selectNearbyPointer}
	onpointerleave={() => (pointerPreview = undefined)}
	onpointercancel={() => { pointerPreview = undefined; touchEdge = undefined; }}
	aria-label={`Category-year network. See Sources and Method for historical context. ${categories.length} category labels, ${years.length} year markers, ${edges.length} displayed category-year connections.`}
>
	<defs>
		<filter id="diffuse-halo" filterUnits="userSpaceOnUse" x="-32" y="-32" width={networkLayout.stage.width + 64} height={networkLayout.stage.height + 64}>
			<feGaussianBlur stdDeviation={visual.diffuseBlur} />
		</filter>
		{#if effectMode === 'chapter1' && diffuseGradient}
			{#each activeEdges.filter((edge) => (edge.categoryId === 'mixed-black' && phase2EdgeIds.has(edge.id)) || (edge.categoryId === 'black' && edge.provenance === 'prior physical exhibition mapping')) as edge (edge.id)}
				{@const start = networkLayout.categoryPoints[edge.categoryId]}
				{@const end = networkLayout.yearPoints[edge.yearId]}
				<linearGradient id={`diffuse-gradient-${edge.id}`} gradientUnits="userSpaceOnUse" x1={start.x} y1={start.y} x2={end.x} y2={end.y}>
					<stop offset="0%" stop-color={visual.diffuseGradientStart} />
					<stop offset="100%" stop-color={visual.diffuseGradientEnd} />
				</linearGradient>
			{/each}
		{/if}
	</defs>
	<g bind:this={cameraWorld} class="camera-world" style:transform={openingDisplayedViewport ? openingTransform : handoffViewport ? 'none' : panTransform}>

	{#if networkLayout.frame}
		<rect class="reference-frame" x={networkLayout.frame.left * networkLayout.stage.width} y={networkLayout.frame.top * networkLayout.stage.height} width={networkLayout.frame.width * networkLayout.stage.width} height={networkLayout.frame.height * networkLayout.stage.height} />
	{/if}
	{#if !artworkView}
		<text class="axis-caption" x={networkLayout.preset.networkBounds.left * networkLayout.stage.width} y={networkLayout.preset.networkBounds.top * networkLayout.stage.height - 14}>{layoutPreset === 'A' ? 'CATEGORY LABELS · ORIGINAL SOURCE ORDER' : 'CATEGORY LABELS · ORIGINAL PALETTE GROUPS'}</text>
		<text class="axis-caption" x={networkLayout.preset.networkBounds.left * networkLayout.stage.width} y={networkLayout.preset.networkBounds.bottom * networkLayout.stage.height + 23}>CENSUS YEAR LABELS</text>
	{/if}

	{#snippet edgeLayer(foreground: boolean)}
	<g class="edge-layer" data-opening-plane={openingCameraActive ? (foreground ? 'front' : 'back') : undefined}>
		{#each activeEdges as edge, edgeIndex (edge.id)}
			{#if foreground === (openingCameraActive && openingForegroundEdges.has(edge.id))}
				{@const category = categoryById[edge.categoryId]}
				{@const year = yearById[edge.yearId]}
				{@const start = networkLayout.categoryPoints[edge.categoryId]}
				{@const end = networkLayout.yearPoints[edge.yearId]}
				{@const categoryFocusEdge = inspectedCategoryId === edge.categoryId}
				{@const lineFocusEdge = inspectedEdge?.id === edge.id}
				{@const exhibitSupplement = edge.provenance === 'prior physical exhibition mapping'}
				{@const whiteContext = Boolean(chapter && chapter !== 'opening' && exhibitSupplement && edge.categoryId === 'white')}
				{@const emphasis = rolesForEdge(edge.id)}
				{@const role = chapter && chapter !== 'opening' ? chapterRole(emphasis, chapter, narrativePhase) : undefined}
				{@const edgeEnabled = activeInteractionEnabled && (!role || role === 'current')}
				{@const chapterOneIsVisible = openingActive || effectMode === 'chapter1' || chapter && chapter !== 'opening' && emphasis.includes('chapter1') && role !== 'unrevealed'}
				{@const chapter1SourceEdge = chapterOneIsVisible && phase2EdgeIds.has(edge.id)}
				{@const chapter1ExhibitionBlack = chapterOneIsVisible && exhibitSupplement && edge.categoryId === 'black'}
				{@const chapter1FocusEdge = chapter1SourceEdge || chapter1ExhibitionBlack}
				{@const diffuseHaloEligible = Boolean(phase2EdgeIds.has(edge.id) && edge.categoryId === 'mixed-black' || exhibitSupplement && edge.categoryId === 'black')}
				{@const diffuse = chapterOneEffectActive && Boolean(chapter1SourceEdge && edge.categoryId === 'mixed-black' || chapter1ExhibitionBlack)}
				{@const crisp = chapterOneEffectActive && chapter1SourceEdge && edge.categoryId !== 'mixed-black'}
				{@const color = diffuse ? (diffuseGradient ? `url(#diffuse-gradient-${edge.id})` : visual.diffuse) : crisp ? visual.crisp : category.color}
				{@const chapterOneGrowing = !reducedMotion && activeChapterEntering && chapter === 'chapter1' && role === 'current'}
				{@const baseOpacity = whiteContext ? .28 : chapter === 'chapter1' && chapter1ExhibitionBlack ? (chapterOneGrowing ? 0.50 : 0.42) : chapter === 'chapter4' && exhibitSupplement ? (edge.categoryId === 'black' ? .22 : .16) : role ? narrativeVisual[role] : effectMode === 'chapter1' ? (chapter1FocusEdge ? (diffuse ? visual.diffuseOpacity : visual.crispOpacity) : visual.chapter1ContextOpacity) : exhibitSupplement ? (edge.categoryId === 'black' ? 0.20 : 0.34) : visual.neutralOpacity}
				{@const edgeOpacity = cameraEdgeId ? (lineFocusEdge ? 1 : evidenceExamining ? baseOpacity * (chapter1ExhibitionBlack ? 0.74 : diffuse ? chapterOneEmphasis.archiveRedCoreOpacity : chapterOneEmphasis.archiveContextOpacity) : baseOpacity) : edgeEnabled && visualFocusLocked && (categoryFocusEdge || lineFocusEdge) ? 1 : !visualFocusLocked ? baseOpacity : inspectedEdge ? baseOpacity * 0.72 : inspectedCategoryId ? Math.min(baseOpacity, visual.categoryFocusContextOpacity) : baseOpacity}
				{@const territorialEdge = territorialEdgeIds.has(edge.id)}
				{@const evidenceRelevant = Boolean(evidenceAssociation?.relatedYearIds.includes(edge.yearId) || evidenceAssociation?.relatedCategoryIds.includes(edge.categoryId))}
				{@const activeHaloOpacity = (role ? narrativeVisual.currentHalo * visual.diffuseHaloOpacity * baseOpacity / narrativeVisual.current : visual.diffuseHaloOpacity) * (cameraEdgeId ? (evidenceExamining ? chapterOneEmphasis.archiveRedHaloOpacity : 1) : visualFocusLocked && inspected && !categoryFocusEdge && !lineFocusEdge ? 0.48 : 1)}
				{@const haloOpacity = diffuse || chapterOneHaloReceding ? activeHaloOpacity : 0}
				{@const chapter3LineDelay = islandArrivalByEdgeId.get(edge.id)}
				{@const chapter3Growing = chapter === 'chapter3' && chapterThreeRelayStarted && !reducedMotion && chapter3LineDelay !== undefined}
				{@const chapterTwoShot = chapter === 'chapter2' ? readingFrame?.chapterTwoShot : undefined}
				{@const chapterTwoDisappearing = chapterTwoShot === 'absence' && edge.id === 'edge-mexican-year-1930'}
				{@const chapterTwoContextLine = chapterTwoShot === 'community' && edge.id === 'edge-mexican-year-1930'}
				{@const chapterTwoFocus = Boolean(chapterTwoShot && chapterTwoShot !== 'community' && edge.id === chapterTwoFocusEdge(chapterTwoShot))}
				{@const indianNamingLine = indianNamingCueActive && chapterTwoShot === 'race' && edge.id === 'edge-indian-year-1930'}
				{@const indianNamingRest = .82}
				{@const originComparison = originReading && (edge.id === chapterTwoFocusEdge('sample') || edge.id === chapterTwoFocusEdge('origin'))}
				{@const chapterTwoGrowing = !reducedMotion && activeChapterEntering && chapter === 'chapter2' && role === 'current'}
				{@const chapterTwoDirectDraw = chapterTwoGrowing && lightweightChapterTwo}
				{@const timingSeed = (category.order * 29 + year.order * 17) % 101}
				{@const chapterTwoCategoryOrigin = chapterTwoGrowing && edge.id === 'edge-mexican-year-1930'}
				{@const chapterTwoLineDelay = chapterTwoCategoryOrigin ? chapterTwoMotion.lineLeadMs : chapterTwoMotion.lineLeadMs + year.order * chapterTwoMotion.yearStepMs + timingSeed * 3}
				{@const chapterTwoDrawMs = 480 + timingSeed * 3}
				{@const pulseStart = chapterTwoMotion.lineGrowthEndMs + timingSeed * 2}
				{@const pulseEnd = chapterTwoMotion.flickerSettleMs - (timingSeed % 19) * 14}
				{@const lineTiming = chapterOneGrowing ? `--line-delay:${chapterOneEmphasis.lineLeadMs + year.order * chapterOneEmphasis.yearStepMs + timingSeed * 3}ms;--line-draw:${510 + timingSeed * 3}ms;--line-decay:${460 + timingSeed * 4}ms` : chapterTwoGrowing ? `--line-delay:${chapterTwoLineDelay}ms;--line-draw:${chapterTwoDrawMs}ms;--line-decay:${430 + timingSeed * 4}ms` : undefined}
				{@const pulseColor = categoryById[phase3CategoryIds[(phase3CategoryIds.indexOf(edge.categoryId) + 1 + timingSeed % Math.max(1, phase3CategoryIds.length - 1)) % phase3CategoryIds.length]]?.color ?? color}
				{@const pulseTiming = chapterTwoGrowing ? `--pulse-start:${pulseStart}ms;--pulse-duration:${pulseEnd - pulseStart}ms;--glow-peak:${0.34 + timingSeed / 620};--pulse-color:${pulseColor};--rest-color:${color}` : undefined}
				{@const clipWidth = Math.hypot(end.x - start.x, end.y - start.y) + (openingActive ? 56 : 16)}
				{@const growing = !reducedMotion && (openingActive && !openingCameraActive || chapterTwoGrowing && !chapterTwoDirectDraw || chapter3Growing)}
				{#if growing}
					<clipPath id={`chapter-growth-${edge.id}`} transform={`translate(${chapterOneGrowing || chapterTwoGrowing && !chapterTwoCategoryOrigin ? end.x : start.x} ${chapterOneGrowing || chapterTwoGrowing && !chapterTwoCategoryOrigin ? end.y : start.y}) rotate(${Math.atan2(end.y - start.y, end.x - start.x) * 180 / Math.PI + (chapterOneGrowing || chapterTwoGrowing && !chapterTwoCategoryOrigin ? 180 : 0)})`}>
						<rect class={openingActive ? 'opening-edge-growth' : 'chapter-edge-growth'} data-opening-edge-id={openingActive ? edge.id : undefined} data-growth-origin={chapterOneGrowing ? 'year' : chapter3Growing ? 'category' : chapterTwoGrowing ? chapterTwoCategoryOrigin ? 'category' : 'year' : undefined} style={openingActive ? `--opening-edge-delay:${edgeIndex * motion.openingEdgeStaggerMs}ms;--opening-edge-duration:${motion.openingEdgeDurationMs}ms` : chapter3Growing ? `--line-delay:${chapter3LineDelay}ms;--line-draw:${narrativeMotion.territorialCategoryLineReveal}ms;--chapter-clip-width:${clipWidth}px` : `${lineTiming};--chapter-clip-width:${clipWidth}px`} x={openingActive ? -28 : -8} y={openingActive ? -28 : -8} width={clipWidth} height={openingActive ? 56 : 16} />
					</clipPath>
				{/if}
				{#if diffuseHaloEligible && (diffuse || chapterOneHaloReceding) && !(chapter === 'chapter1' && exhibitSupplement)}
					{#each (chapter === 'chapter1' && diffuse ? chapterOneGlowWidths : diffuseGlowWidths) as glowWidth, glowIndex (`${edge.id}-${glowWidth}`)}
						{@const layerAlpha = diffuse && chapter === 'chapter1' ? chapterOneGlowAlpha[glowIndex] : (20 + (8 - glowWidth) * 10) / 255}
						{@const layerOpacity = haloOpacity * layerAlpha}
						<line class="edge-halo" class:chapter-one-drawing={chapterOneGrowing && diffuse} pathLength={chapterOneGrowing && diffuse ? 1 : undefined} class:chapter-one-decay={chapterOneGrowing && diffuse} class:chapter1-layered-halo={diffuse && chapter === 'chapter1'} class:chapter1-halo-receding={chapterOneHaloReceding} data-reveal-role={role} data-chapter1-halo={diffuse ? 'active' : chapterOneHaloReceding ? 'receding' : 'inactive'} data-glow-width={glowWidth} style={chapterOneHaloReceding ? `--halo-opacity:${layerOpacity};--chapter-memory:${narrativeMotion.memory}ms` : chapterOneGrowing && diffuse ? `${lineTiming};--line-decay:1250ms;--line-peak:${Math.min(1, layerOpacity * 1.1)};--line-rest:${layerOpacity}` : undefined} x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke={diffuseGradient && chapterOneEffectActive ? color : visual.diffuse} stroke-width={glowWidth * visual.diffuseHaloWidth / 8 * (chapter === 'chapter1' ? 0.9 : 1)} filter={glowIndex === 0 && !(chapter === 'chapter1' && diffuse) ? 'url(#diffuse-halo)' : undefined} opacity={layerOpacity} clip-path={growing ? `url(#chapter-growth-${edge.id})` : undefined} aria-hidden="true" />
					{/each}
				{/if}
				<g class:active-line-glow={chapter === 'chapter4' && role === 'current' && !chapterFourReading} color={color}>
					{#if chapter === 'chapter2' && (chapterTwoFocus || chapterTwoContextLine || originComparison || role === 'current' || indianNamingLine) || chapter === 'chapter3' && role === 'current'}
						<line class="guided-edge-halo" class:chapter-two-direct-draw={chapterTwoDirectDraw} class:indian-naming-halo={indianNamingLine && !reducedMotion} x1={start.x} y1={start.y} x2={end.x} y2={end.y}
							pathLength={chapterTwoDirectDraw ? 1 : undefined} style={chapterTwoDirectDraw ? `${lineTiming};--draw-from:${chapterTwoCategoryOrigin ? 1 : -1}` : undefined}
							stroke={color} opacity={indianNamingLine ? .19 : chapterTwoFocus || chapterTwoContextLine ? .25 : chapterTwoShot ? 0 : territorialRoutes.length ? (territorialEdge ? .22 : .035) : .17}
							clip-path={growing ? `url(#chapter-growth-${edge.id})` : undefined} aria-hidden="true" />
					{/if}
					{#if chapterTwoGrowing}
						<line class="chapter-two-edge-glow" class:chapter-two-direct-draw={chapterTwoDirectDraw} pathLength={chapterTwoDirectDraw ? 1 : undefined} style={`${pulseTiming};${chapterTwoDirectDraw ? `${lineTiming};--draw-from:${chapterTwoCategoryOrigin ? 1 : -1}` : ''}`}
							x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke={color}
							clip-path={growing ? `url(#chapter-growth-${edge.id})` : undefined} aria-hidden="true" />
					{/if}
					<line
						class="data-edge"
						class:chapter-one-decay={chapterTwoGrowing}
						class:chapter-one-drawing={chapterOneGrowing}
						class:opening-edge-stroke={openingCameraActive}
						pathLength={chapterOneGrowing || openingCameraActive || chapterTwoDirectDraw ? 1 : undefined}
						class:chapter-two-spotlight={Boolean(chapterTwoShot)}
						class:indian-naming-line={indianNamingLine && !reducedMotion}
						style:--naming-original-color={indianNamingLine ? color : undefined}
						style:--naming-start-opacity={indianNamingLine ? .26 : undefined}
						style:--naming-rest-opacity={indianNamingLine ? indianNamingRest : undefined}
						class:chapter-two-pulse={chapterTwoGrowing}
						class:chapter-two-direct-draw={chapterTwoDirectDraw}
						style:--draw-from={chapterTwoDirectDraw ? chapterTwoCategoryOrigin ? 1 : -1 : undefined}
						class:chapter-two-disappearing={chapterTwoDisappearing && !reducedMotion}
						data-chapter-two-focus={chapterTwoFocus ? chapterTwoShot : undefined}
						data-source-edge-id={edge.id}
						data-evidence-location={evidenceLocated && evidenceRelevant ? 'existing-adjacency-not-verification' : undefined}
						data-reveal-role={role}
						class:line-focus-edge={lineFocusEdge && !openingHover}
						class:preview-edge={!visualFocusLocked && lineFocusEdge}
						class:diffuse-edge={diffuse}
						class:chapter-one-red-core={diffuse && chapter === 'chapter1'}
						class:crisp-edge={crisp}
						class:category-focus-edge={categoryFocusEdge}
						class:exhibition-edge={exhibitSupplement}
						style={openingCameraActive ? openingLineTiming(edgeIndex, edges.length) : chapterTwoDisappearing ? `--absence-camera:${chapterTwoAbsenceCameraDelay}ms;--absence-decay:${chapterTwoMotion.absenceDecayMs}ms` :
							lineTiming ? `${lineTiming};--line-peak:${chapterOneGrowing && diffuse ? .79 : 1};--line-rest:${chapterTwoGrowing || diffuse ? baseOpacity : baseOpacity * (0.64 + timingSeed / 550)}${pulseTiming ? `;${pulseTiming}` : ''}` : undefined}
						x1={start.x}
						y1={start.y}
						x2={end.x}
						y2={end.y}
						stroke={color}
						stroke-width={indianNamingLine || (lineFocusEdge || categoryFocusEdge) && visualFocusLocked || chapterTwoFocus || chapterTwoDisappearing || chapterTwoContextLine || originComparison ? visual.selectedLineWidth : diffuse && chapter === 'chapter1' ? chapterOneEmphasis.redCoreWidth : role === 'current' && chapter !== 'chapter1' ? 1.17 : visual.dataLineWidth}
						opacity={chapter === 'chapter1' && evidenceExamining && evidenceAssociation?.relatedCategoryIds.includes('mixed-black') ? (edge.categoryId === 'mixed-black' ? Math.max(baseOpacity * .88, .38) : baseOpacity * (chapter1ExhibitionBlack ? .52 : chapterOneGuideReturning && role === 'current' ? .49 : .19)) :
						territorialRoutes.length ? (territorialEdge ? Math.max(baseOpacity, .82) : baseOpacity * .23) :
						chapterFourReading ? (evidenceRelevant ? Math.max(baseOpacity, .81) : exhibitSupplement ? baseOpacity * .5 : baseOpacity * .18) :
						chapterTwoShot ? (chapterTwoShot === 'race' && edge.id === 'edge-hindu-year-1930' ? 0 : indianNamingLine ? indianNamingRest : chapterTwoFocus ? 1 : originComparison ? .22 : chapterTwoDisappearing ? 0 : chapterTwoContextLine ? 1 : chapterTwoShot === 'absence' ? role === 'current' ? baseOpacity * 0.28 : Math.max(baseOpacity * 0.5, 0.045) : baseOpacity * (role === 'current' ? 0.28 : 0.12)) : cameraEdgeId ? edgeOpacity : evidenceExamining && evidenceRelevant ? Math.max(edgeOpacity, baseOpacity) : evidenceExamining && !chapter1FocusEdge ? edgeOpacity * 0.35 : edgeOpacity}
						clip-path={growing ? `url(#chapter-growth-${edge.id})` : undefined}
						aria-hidden="true"
					/>
				</g>
				<line
					class="edge-hit"
					class:inactive-hit={!edgeEnabled}
					data-edge-id={edge.id}
					x1={start.x}
					y1={start.y}
					x2={end.x}
					y2={end.y}
					role="button"
					tabindex={edgeEnabled ? 0 : -1}
					aria-hidden={edgeEnabled ? undefined : true}
					aria-label={`${category.label} to ${year.year}, ${exhibitSupplement ? 'adjusted category-year line; see Sources & Method' : `2024 source-derived edge, present in ${edge.rawDrawRecordIds.length} raw draw records`}`}
					aria-pressed={selectedEdgeId === edge.id}
					onpointerdown={(event) => { touchEdge = event.pointerType === 'touch' ? targetAt(event) : undefined; }}
					onfocus={(event) => previewKeyboard(event, { kind: 'edge', id: edge.id })}
					onblur={() => (keyboardPreview = undefined)}
					onclick={(event) => clickEdge(event, edge.id)}
					onkeydown={(event) => activate(event, { kind: 'edge', id: edge.id })}
				/>
			{/if}
		{/each}
	</g>
	{/snippet}

		{@render edgeLayer(false)}
		{#if openingCameraActive}
			<OpeningWorld onAssetError={onOpeningAssetError} />
			{@render edgeLayer(true)}
		{/if}

	{#if chapter === 'chapter3' || ending}
		<g class="territorial-layer" class:ending-trace={ending} aria-label="Island-to-Category relationships in the diagram; see Sources & Method">
			{#each sourceIslandCategoryLinks as link, index (link.id)}
				{@const category = categoryById[link.categoryId]}
				{@const point = networkLayout.categoryPoints[link.categoryId]}
				{@const control1X = link.anchor.x + (point.x - link.anchor.x) * 0.3}
				{@const control1Y = link.anchor.y + (point.y - link.anchor.y) * 0.3 - 60}
				{@const control2X = link.anchor.x + (point.x - link.anchor.x) * 0.7}
				{@const control2Y = link.anchor.y + (point.y - link.anchor.y) * 0.7 - 60}
				{@const geometry = `M${link.anchor.x} ${link.anchor.y} C${control1X} ${control1Y}, ${control2X} ${control2Y}, ${point.x} ${point.y}`}
				{@const emphasized = territorialRoutes.some(route => route.island === link.islandLabel && route.category === link.categoryId)}
				<path class="territorial-arc" class:territorial-emphasis={emphasized} class:territorial-entering={chapterThreeRelayStarted && chapter === 'chapter3' && !reducedMotion} pathLength="1" data-island-label={link.islandLabel} data-linked-category-id={link.categoryId} data-category-year-edge-ids={link.categoryYearEdgeIds.join(' ')} data-source-record-count={link.rawDrawRecordIds.length} style={`--arc-delay:${territorialArcTimings[index].start}ms;--territorial-draw:${territorialArcTimings[index].duration}ms;--island-link-color:${category.color}`} d={geometry} aria-label={`${link.islandLabel} to ${category.label}; diagram relationship; see Sources & Method`} />
			{/each}
			{#each sourceIslandAnchors as anchor (anchor.id)}
				<circle class="territorial-anchor" class:territorial-emphasis={emphasizedIslands.has(anchor.label)} data-island-anchor-label={anchor.label} cx={anchor.x} cy={anchor.y} r="6" fill={anchor.color} />
				<text class="territorial-anchor-label" class:territorial-emphasis={emphasizedIslands.has(anchor.label)} data-island-label={anchor.label} x={anchor.x} y={anchor.y - 10} text-anchor="middle">{anchor.label}</text>
			{/each}
			<text class="editorial-layer-label" x={networkLayout.stage.width - 460} y="72" text-anchor="end">Island–Category links · See Sources & Method</text>
		</g>
	{/if}

	{#if ending}
		{@const future = networkLayout.yearPoints['year-2050']}
		{@const slots = networkLayout.preset.categorySlots}
		<g class="speculative-layer" aria-label="Imagined future relationships, not Census history">
				{#each imaginedCategories as index (index)}
					{@const position = (index * 37 % imaginedCategoryCount) / (imaginedCategoryCount - 1)}
					{@const x = networkLayout.stage.width * (slots.start + (slots.end - slots.start) * position)}
					{@const y = networkLayout.categoryPoints.other.y}
					{@const angle = Math.atan2(future.y - y, future.x - x) * 180 / Math.PI}
					<g class="imagined-origin" style={`--branch-delay:${lightweightEnding ? mobileFutureStartMs + index * mobileBranchStaggerMs : index * imaginedBranchStaggerMs}ms;--branch-draw:${lightweightEnding ? mobileBranchDrawMs : imaginedBranchDrawMs}ms`}>
						<circle cx={x} cy={y} r="2.8" />
						{#if !lightweightEnding}
							<clipPath id={`imagined-growth-${index}`} transform={`translate(${x} ${y}) rotate(${angle})`}>
								<rect class="imagined-growth" x="-4" y="-8" width={Math.hypot(future.x - x, future.y - y) + 8} height="16" />
							</clipPath>
						{/if}
						<g class="imagined-branch-glow" class:imagined-direct={lightweightEnding}>
							{#if lightweightEnding}
								<line class="imagined-branch-halo" pathLength="1" x1={x} y1={y} x2={future.x} y2={future.y} aria-hidden="true" />
							{/if}
							<line data-speculative-destination="year-2050" pathLength="1" x1={x} y1={y} x2={future.x} y2={future.y}
								clip-path={lightweightEnding ? undefined : `url(#imagined-growth-${index})`} />
						</g>
					</g>
				{/each}
		</g>
	{/if}

	<g class="category-layer">
		{#each activeCategories as category (category.id)}
			{@const point = networkLayout.categoryPoints[category.id]}
			{@const labelLines = layoutPreset === 'A' ? category.labelLines : [networkLayout.preset.categoryLabel.displayLabels?.[category.id] ?? category.label]}
			{@const labelY = point.y + networkLayout.preset.categoryLabel.offsetY - (labelLines.length - 1) * networkLayout.preset.categoryLabel.lineStep}
			{@const emphasis = (Object.keys(chapterCategories) as Chapter[]).filter((key) => chapterCategories[key].has(category.id))}
			{@const role = chapter && chapter !== 'opening' ? chapterRole(emphasis, chapter, narrativePhase) : undefined}
			{@const categoryEnabled = activeInteractionEnabled && (!role || role === 'current')}
			{@const originCategory = originReading && (category.id === 'mexican' || category.id === 'mexican-mexican-american-chicano')}
			<g data-category-id={category.id} class:territorial-category={chapter === 'chapter3' && islandCategoryIds.has(category.id)} class:territorial-emphasis={emphasizedCategories.has(category.id)} class:origin-endpoint={originCategory} class:origin-endpoint-muted={originCategory && originFocus?.categoryId !== category.id} data-reveal-role={role} opacity={chapter && chapter !== 'opening' && category.id === 'white' ? .58 : chapter === 'chapter4' && category.id === 'black' ? .58 : role ? narrativeVisual[role] : undefined} class:inactive-hit={!categoryEnabled} role="button" tabindex={categoryEnabled ? 0 : -1} aria-hidden={categoryEnabled ? undefined : true} aria-label={`Focus category ${category.label}`} aria-pressed={selectedCategoryId === category.id}
				onfocus={(event) => previewKeyboard(event, { kind: 'category', id: category.id })}
				onblur={() => (keyboardPreview = undefined)}
				onclick={() => lock({ kind: 'category', id: category.id })}
				onkeydown={(event) => activate(event, { kind: 'category', id: category.id })}>
			<circle class="category-hit" cx={point.x} cy={point.y} r="11" aria-hidden="true" />
			<circle class="category-node" class:diffuse-node={chapterOneEffectActive && (category.id === 'mixed-black' || category.id === 'black')} class:crisp-node={chapterOneEffectActive && phase2CategoryIds.has(category.id)} class:shuffle-node={chapter === 'chapter2' && role === 'current'} class:inspected-node={inspectedCategoryId === category.id || selectedCategoryId === category.id} class:line-endpoint={inspectedEdge?.categoryId === category.id} cx={point.x} cy={point.y} r={layoutPreset === 'A' ? 2.2 : 4} aria-hidden="true" style={`--source-category-color:${category.color}`} />
			<text class="category-label" class:evidence-label={chapter !== 'chapter3' && evidenceLocated && Boolean(evidenceAssociation?.relatedCategoryIds.includes(category.id))} class:reading-endpoint={evidenceLocated && readingEdge?.categoryId === category.id} class:inspected={inspectedCategoryId === category.id} x={point.x} y={labelY} text-anchor="middle" style={`font-size:${networkLayout.preset.categoryLabel.fontSize}px`}>
				{#each labelLines as line, index (index)}
					<tspan x={point.x} dy={index === 0 ? 0 : networkLayout.preset.categoryLabel.lineStep}>{line}</tspan>
				{/each}
			</text>
			</g>
		{/each}
	</g>

	<g class="year-layer">
		{#each activeYears.filter(({ role }) => role !== 'speculative-marker' || ending) as year (year.id)}
			{@const point = networkLayout.yearPoints[year.id]}
			{@const emphasis = (Object.keys(chapterYears) as Chapter[]).filter((key) => chapterYears[key].has(year.id))}
			{@const role = chapter && chapter !== 'opening' ? chapterRole(emphasis, chapter, narrativePhase) : undefined}
			{@const yearEvidence = Boolean(evidenceAssociation?.relatedYearIds.includes(year.id))}
			{@const originYear = originReading && (year.id === 'year-1970' || year.id === 'year-1980')}
			<g data-year-id={year.id} class:origin-endpoint={originYear} class:origin-endpoint-muted={originYear && originFocus?.yearId !== year.id} class:final-future-point={ending && year.role === 'speculative-marker'}
				style:--future-reveal={ending && year.role === 'speculative-marker' ? futureRevealMs + 'ms' : undefined} data-reveal-role={role} class:evidence-year={yearEvidence && evidenceTrace} opacity={chapter === 'chapter2' && readingFrame?.chapterTwoShot === 'absence' ? (yearEvidence ? 1 : year.id === 'year-1930' ? 0.38 : 0.09) : evidenceLocated && yearEvidence ? 1 : role && role !== 'current' ? narrativeVisual.yearSkeleton : undefined}>
			{#if year.id === 'year-1940' && (chapterTwoAbsenceSettled || outgoingFrame?.chapterTwoShot === 'absence') && readingFrame?.chapterTwoShot === 'absence'}
				<circle class="absence-year-ring" cx={point.x} cy={point.y} r="12" aria-label="1940: Mexican is absent as a standalone race code" />
			{/if}
			<path class="year-tick" class:connected-year={inspectedYearIds.has(year.id)} class:context-year={Boolean(inspectedCategoryId) && !inspectedYearIds.has(year.id)} d={`M${point.x} ${point.y - 7} v14`} />
			<circle class:speculative-node={year.role === 'speculative-marker'} class:connected-year={inspectedYearIds.has(year.id)} class:context-year={Boolean(inspectedCategoryId) && !inspectedYearIds.has(year.id)} class="year-node" cx={point.x} cy={point.y} r={layoutPreset === 'A' ? 1.6 : 3.5} />
			<text class="year-label" class:evidence-label={evidenceLocated && Boolean(evidenceAssociation?.relatedYearIds.includes(year.id))} class:connected-year={inspectedYearIds.has(year.id)} class:context-year={Boolean(inspectedCategoryId) && !inspectedYearIds.has(year.id)} x={point.x} y={point.y + networkLayout.preset.yearLabel.offsetY} text-anchor="middle" style={`font-size:var(--year-label-size,${networkLayout.preset.yearLabel.fontSize}px)`}>{year.year}{year.role === 'speculative-marker' ? '*' : ''}</text>
			{#if yearEvidence && evidenceTrace}<rect class="evidence-year-hit" x={point.x - 18} y={point.y - 12} width="36" height="42" fill="transparent" role="button" tabindex="0" aria-label={`Open evidence for Census ${year.year}: ${evidenceAssociation?.label}`} onclick={() => onEvidenceOpen(year.id)} onkeydown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onEvidenceOpen(year.id); } }} />{/if}
			</g>
		{/each}
	</g>
	{#if evidenceAssociation?.associationType === 'directEvidence' && evidenceLocated && !cameraFrame?.chapterTwoShot && chapter !== 'chapter3' && (!chapterFourReading || cameraFrame)}
		<g class="evidence-reference-layer" aria-label="Document references">
			{#each [...evidenceAssociation.relatedYearIds, ...evidenceAssociation.relatedCategoryIds] as referenceId (referenceId)}
				{@const point = networkLayout.yearPoints[referenceId] ?? networkLayout.categoryPoints[referenceId]}
				<g class="evidence-reference" data-evidence-reference={referenceId} role="button" tabindex={evidenceTrace ? 0 : -1} aria-label={`Reopen evidence: ${evidenceAssociation.label}; ${evidenceAssociation.associationType}`} onclick={() => { if (evidenceTrace) onEvidenceOpen(referenceId); }} onkeydown={(event) => { if (evidenceTrace && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onEvidenceOpen(referenceId); } }}>
					<rect x={point.x - 49} y={point.y + 31} width="98" height="31" fill="#111315" />
				<text x={point.x} y={point.y + 51} text-anchor="middle" fill="#e0cf9a" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="12.5" font-weight="400" letter-spacing="1.15">DOCUMENT</text>
				</g>
			{/each}
		</g>
	{/if}
	</g>
</svg>

{#snippet focusPanel()}
{#if panelCategory}
	<section class="category-focus-panel" class:focus-locked={Boolean(selection)} class:mexican-context-selected={mexicanContextSelected} style={`--focus-category-color:${panelCategory.color}`} aria-label="Network focus">
		{#if selection}<button class="clear-network-focus" aria-label="Clear focus" title="Clear focus" onclick={() => { svg.focus(); clear(); }}><span aria-hidden="true">×</span></button>{/if}
		<div aria-live="polite" aria-atomic="true" data-focus-kind={inspectedEdge ? 'edge' : 'category'}>
		{#if inspectedEdge}
			<span class="focus-panel-kicker">Category and year</span>
			<h2>{panelCategory.label}, {yearById[inspectedEdge.yearId].year}</h2>
			<p class="focus-panel-caveat">{mexicanContextSelected ? mexican1930Context.caveat : 'Adjusted for this version. See Sources & Method.'}</p>
			{#if inspectedYearContext}
				<p class="focus-panel-year-summary">{inspectedYearContext.summary}</p>
			{/if}
		{:else}
		<span class="focus-panel-kicker">{inspectedCategoryEdges.length} connections for this category</span>
		<h2>{panelCategory.label}</h2>
		<p class="focus-panel-caveat">Adjusted for this version. See Sources & Method.</p>
		<ol class="focus-year-list" aria-label="Connected year labels">
			{#each inspectedConnectedYears as edge (edge.id)}
				{@const exhibitionMapping = edge.provenance === 'prior physical exhibition mapping'}
				<li class:exhibition-year={exhibitionMapping} aria-label={`${yearById[edge.yearId].year}, connected year`}>{yearById[edge.yearId].year}</li>
			{/each}
		</ol>
		{/if}
		</div>
		{#if inspectedYearContext && selection}
			<a class="focus-source-link" href={inspectedYearContext.sourceUrl} target="_blank" rel="noreferrer">View {inspectedYearContext.year} Census source</a>
		{/if}
		{#if focusedEdgeFrame}
			<button class="focus-evidence-command" onclick={() => onEvidenceOpen(focusedEdgeFrame?.frameId, inspectedEdge?.id)}>Document context: {mexicanContextSelected ? mexican1930Context.heading : focusedEdgeFrame.label}</button>
		{:else if focusHasCategoryEvidence}
			<button class="focus-evidence-command" onclick={() => onEvidenceOpen(inspectedCategoryId)}>Document context: {evidenceAssociation?.label}</button>
		{/if}
	</section>
{/if}
{/snippet}

{#if !artworkView}
	<div class="network-readout" aria-live="polite">
		<span class="readout-hint">{categories.length} source labels · {years.length - 1} historical years · 1 speculative marker · {sourceScriptEdges.length} 2024-script edges + {edges.length - sourceScriptEdges.length} prior-exhibition mappings</span>
	</div>
{/if}
