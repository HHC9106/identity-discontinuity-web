<script lang="ts">
	import { onDestroy } from 'svelte';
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
	import { chapterOneEmphasis, chapter2ShuffleIntervalMs, narrativeMotion, narrativeVisual, revealRole, type Chapter } from '../config/narrative';
	import type { EvidenceAssociation } from '../data/evidenceAssociations';
	import type { EvidenceFrame } from '../data/evidenceFrames';
	import { evidenceCameraBox, islandOpeningCamera, type CameraBox } from '../networkCamera';

	type EffectMode = 'network' | 'chapter1';
	type Target = { kind: 'category' | 'edge'; id: string };

	export let selectedEdgeId = '';
	export let effectMode: EffectMode = 'network';
	export let layoutPreset: LayoutPresetId = 'A';
	export let artworkView = false;
	export let diffuseGradient = false;
	export let onSelect: (edgeId: string) => void = () => {};
	export let chapter: Chapter | undefined = undefined;
	export let chapterEntering = false;
	export let interactionEnabled = true;
	export let reducedMotion = false;
	export let ending = false;
	export let openingActive = false;
	export let evidenceAssociation: EvidenceAssociation | undefined = undefined;
	export let evidenceLocated = false;
	export let evidenceExamining = false;
	export let evidenceTrace = false;
	export let onEvidenceOpen: (referenceId?: string) => void = () => {};
	export let cameraFrame: EvidenceFrame | undefined = undefined;
	export let islandShot: 'origins' | 'incoming' | 'network' | undefined = undefined;
	export let onCameraSettled: () => void = () => {};
	let cameraBox: CameraBox = [0, 0, 1920, 1080];
	let cameraRequest = 0;
	let cameraTargetKey = '';
	$: moveCamera(networkLayout, cameraFrame, reducedMotion, islandShot, chapter === 'chapter4' || ending);
	onDestroy(() => cancelAnimationFrame(cameraRequest));

	function moveCamera(layout: typeof networkLayout, frame: EvidenceFrame | undefined, reduced: boolean, shot?: 'origins' | 'incoming' | 'network', speculativeFuture = false) {
		const target = shot ? islandOpeningCamera(layout, shot) : speculativeFuture && !frame ? [0, 0, 2380, layout.stage.height] as CameraBox : evidenceCameraBox(layout, frame);
		const key = `${shot ?? frame?.frameId ?? 'wide'}:${target.join(' ')}:${reduced}`;
		if (key === cameraTargetKey) return;
		cameraTargetKey = key;
		cancelAnimationFrame(cameraRequest);
		if (reduced) {
			cameraBox = target;
			queueMicrotask(onCameraSettled);
			return;
		}
		const start = [...cameraBox];
		const started = performance.now();
		const duration = shot === 'origins' ? 0 : shot === 'incoming' ? 2400 : shot === 'network' ? 1500 : frame?.cameraComposition === 'island-boundary' ? 1300 : frame?.cameraComposition === 'year-comparison' ? 800 : 1100;
		if (duration === 0) { cameraBox = target; return; }
		function step(now: number) {
			const progress = Math.min(1, (now - started) / duration);
			const eased = progress * progress * (3 - 2 * progress);
			cameraBox = target.map((value, index) => start[index] + (value - start[index]) * eased) as CameraBox;
			if (progress < 1) cameraRequest = requestAnimationFrame(step);
			else onCameraSettled();
		}
		cameraRequest = requestAnimationFrame(step);
	}
	export let narrativePhase: 'overview' | 'enter' | 'explore' | 'continue' | 'ending' | undefined = undefined;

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
	let shuffledColors = Object.fromEntries(categories.map(({ id, color }) => [id, color]));
	let shuffleDelayTimer: ReturnType<typeof setTimeout> | undefined;
	let shuffleTimer: ReturnType<typeof setTimeout> | undefined;
	let shuffleStartedAt: number | undefined;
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
	const islandArrivalIndexByEdgeId = new Map<string, number>();
	sourceIslandCategoryLinks.forEach((link, index) => {
		for (const edgeId of link.categoryYearEdgeIds) {
			if (!islandArrivalIndexByEdgeId.has(edgeId)) islandArrivalIndexByEdgeId.set(edgeId, index);
		}
	});
	const speculativeCategoryIds = ['other', 'mixed-black', 'other-spanish-hispanic-or-latino', 'other-api'];
	const speculativeFutureYears = [
		{ id: 'future-2060', label: '2060?', offsetX: 130, offsetY: 0 },
		{ id: 'future-2100', label: '2100?', offsetX: 300, offsetY: -24 },
		{ id: 'future-2150', label: '2150?', offsetX: 470, offsetY: 24 },
	];
	const diffuseGlowWidths = [8, 7, 6, 5, 4, 3, 2];
	const edgeById = new Map(edges.map((edge) => [edge.id, edge]));
	let pointerPreview: Target | undefined;
	let keyboardPreview: Target | undefined;
	let svg: SVGSVGElement;
	let selectedCategoryId = '';
	let networkLayout = createNetworkLayout(categories.map(({ id }) => id), years, layoutPreset);
	$: chapterVisualKey = `${chapter ?? 'network'}:${narrativePhase ?? 'review'}:${openingActive}`;
	$: activeInteractionEnabled = narrativePhase ? narrativePhase === 'explore' || narrativePhase === 'ending' : interactionEnabled;
	$: activeChapterEntering = narrativePhase ? narrativePhase === 'enter' : chapterEntering;
	$: chapterOneEffectActive = chapter === 'chapter1' || effectMode === 'chapter1';
	$: chapterOneHaloReceding = chapter === 'chapter2' && narrativePhase === 'continue' && !reducedMotion;
	$: networkLayout = createNetworkLayout(categories.map(({ id }) => id), years, layoutPreset);
	$: activeEdges = edges;
	$: activeCategories = categories;
	$: activeYears = years;
	$: if (selectedEdgeId) selectedCategoryId = '';
	$: selection = selectedEdgeId ? { kind: 'edge', id: selectedEdgeId } : selectedCategoryId ? { kind: 'category', id: selectedCategoryId } : undefined;
	$: inspected = pointerPreview ?? keyboardPreview ?? selection;
	$: inspectedEdge = inspected?.kind === 'edge' ? edgeById.get(inspected.id) : undefined;
	$: inspectedCategoryId = inspected?.kind === 'category' ? inspected.id : '';
	$: inspectedCategory = categories.find(({ id }) => id === inspectedCategoryId);
	$: inspectedCategoryEdges = inspectedCategory ? edges.filter(({ categoryId }) => categoryId === inspectedCategory.id) : [];
	$: inspectedScriptEdgeCount = inspectedCategoryEdges.filter(({ provenance }) => provenance !== 'prior physical exhibition mapping').length;
	$: inspectedExhibitionEdgeCount = inspectedCategoryEdges.length - inspectedScriptEdgeCount;
	$: inspectedConnectedYears = inspectedCategoryEdges.slice().sort((left, right) => Number(yearById[left.yearId].year) - Number(yearById[right.yearId].year));
	$: inspectedYearIds = new Set(inspectedEdge ? [inspectedEdge.yearId] : inspectedCategoryEdges.map(({ yearId }) => yearId));
	$: panelCategory = inspectedEdge ? categoryById[inspectedEdge.categoryId] : inspectedCategory;
	$: focusHasEvidence = Boolean(evidenceAssociation && (inspectedEdge ? evidenceAssociation.relatedYearIds.includes(inspectedEdge.yearId) || evidenceAssociation.relatedCategoryIds.includes(inspectedEdge.categoryId) : inspectedCategoryId && evidenceAssociation.relatedCategoryIds.includes(inspectedCategoryId)));
	$: if (!activeInteractionEnabled) clear();
	$: if (chapter === 'chapter2' && !reducedMotion && !shuffleDelayTimer && !shuffleTimer) startColorShuffle();
	$: if ((chapter !== 'chapter2' || reducedMotion) && (shuffleDelayTimer || shuffleTimer)) stopColorShuffle();
	onDestroy(stopColorShuffle);

	function shuffleChapterColors() {
		const colors = phase3CategoryIds.map((id) => shuffledColors[id] ?? categoryById[id].color);
		for (let index = colors.length - 1; index > 0; index -= 1) {
			const swapIndex = Math.floor(Math.random() * (index + 1));
			[colors[index], colors[swapIndex]] = [colors[swapIndex], colors[index]];
		}
		shuffledColors = {
			...shuffledColors,
			...Object.fromEntries(phase3CategoryIds.map((id, index) => [id, colors[index]])),
		};
	}

	function startColorShuffle() {
		shuffleDelayTimer = setTimeout(() => {
			shuffleDelayTimer = undefined;
			if (chapter !== 'chapter2' || reducedMotion) return;
			shuffleStartedAt = performance.now();
			shuffleChapterColors();
		scheduleColorShuffle();
		}, narrativeMotion.chapter2ShuffleDelay);
	}

	function scheduleColorShuffle() {
		if (shuffleStartedAt === undefined) return;
		const elapsed = performance.now() - shuffleStartedAt;
		shuffleTimer = setTimeout(() => {
			shuffleTimer = undefined;
			if (chapter !== 'chapter2' || reducedMotion) return;
			shuffleChapterColors();
			scheduleColorShuffle();
		}, chapter2ShuffleIntervalMs(elapsed));
	}

	function stopColorShuffle() {
		if (shuffleDelayTimer) clearTimeout(shuffleDelayTimer);
		if (shuffleTimer) clearTimeout(shuffleTimer);
		shuffleDelayTimer = undefined;
		shuffleTimer = undefined;
		shuffleStartedAt = undefined;
	}

	function chapterRole(emphasis: readonly Chapter[], current: Chapter) {
		const role = revealRole(emphasis, current);
		const handingOff = narrativePhase ? narrativePhase === 'continue' : !interactionEnabled && !chapterEntering;
		return handingOff && role === 'current' ? 'unrevealed' : role;
	}

	function rolesForEdge(edgeId: string): Chapter[] {
		return (Object.keys(chapterEdges) as Chapter[]).filter((key) => chapterEdges[key].has(edgeId));
	}

	function targetAt(event: MouseEvent): Target | undefined {
		if (!activeInteractionEnabled) return;
		if (!(event.target instanceof Element)) return;
		const category = event.target.closest<SVGGElement>('[data-category-id]');
		if (category?.dataset.categoryId) return { kind: 'category', id: category.dataset.categoryId };

		const hit = event.target.closest<SVGLineElement>('.edge-hit');
		const transform = svg.getScreenCTM();
		if (!hit || !transform) return;
		const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse());
		const limit = parseFloat(getComputedStyle(hit).strokeWidth) / 2;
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
		if (pointerPreview && previousDistance <= nearestDistance + 0.75 && previousDistance < Infinity) return pointerPreview;
		return nearestId ? { kind: 'edge', id: nearestId } : undefined;
	}

	function previewPointer(event: PointerEvent) {
		if (event.pointerType === 'touch') return;
		const next = targetAt(event);
		if (next?.id !== pointerPreview?.id || next?.kind !== pointerPreview?.kind) pointerPreview = next;
	}

	function previewKeyboard(event: FocusEvent, target: Target) {
		if (event.currentTarget instanceof Element && event.currentTarget.matches(':focus-visible')) {
			pointerPreview = undefined;
			keyboardPreview = target;
		}
	}

	function lock(target: Target) {
		pointerPreview = undefined;
		keyboardPreview = undefined;
		selectedCategoryId = target.kind === 'category' ? target.id : '';
		onSelect(target.kind === 'edge' ? target.id : '');
	}

	function clickEdge(event: MouseEvent, edgeId: string) {
		const target = event.detail === 0 ? { kind: 'edge' as const, id: edgeId } : targetAt(event);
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

<svelte:window onkeydowncapture={(event) => { if (event.key === 'Escape' && inspected) clear(); }} />

<div class="network-focus-anchor">{@render focusPanel()}</div>

<svg
	bind:this={svg}
	tabindex="-1"
	class="network-svg"
	class:reference-preset={layoutPreset === 'A'}
	class:web-preset={layoutPreset === 'B'}
	class:chapter-entering={activeChapterEntering}
	class:narrative-reveal={Boolean(chapter)}
	class:chapter-color-shuffle={chapter === 'chapter2'}
	class:chapter-territorial={chapter === 'chapter3'}
	class:chapter3-sequence={chapter === 'chapter3' && narrativePhase === 'enter' && !reducedMotion}
	class:chapter-speculative={chapter === 'chapter4'}
	data-opening-network={openingActive ? 'source-edges' : undefined}
	viewBox={cameraBox.join(' ')}
	data-camera-frame={islandShot ?? cameraFrame?.frameId ?? 'wide'}
	role="group"
	onpointermove={previewPointer}
	onpointerleave={() => (pointerPreview = undefined)}
	onpointercancel={() => (pointerPreview = undefined)}
	aria-label={`2024 source-derived graph plus prior exhibition mappings, historically unverified. ${categories.length} category labels, ${years.length} year markers, ${edges.length} displayed category-year connections.`}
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

	{#if networkLayout.frame}
		<rect class="reference-frame" x={networkLayout.frame.left * networkLayout.stage.width} y={networkLayout.frame.top * networkLayout.stage.height} width={networkLayout.frame.width * networkLayout.stage.width} height={networkLayout.frame.height * networkLayout.stage.height} />
	{/if}
	{#if !artworkView}
		<text class="axis-caption" x={networkLayout.preset.networkBounds.left * networkLayout.stage.width} y={networkLayout.preset.networkBounds.top * networkLayout.stage.height - 14}>{layoutPreset === 'A' ? 'CATEGORY LABELS · ORIGINAL SOURCE ORDER' : 'CATEGORY LABELS · ORIGINAL PALETTE GROUPS'}</text>
		<text class="axis-caption" x={networkLayout.preset.networkBounds.left * networkLayout.stage.width} y={networkLayout.preset.networkBounds.bottom * networkLayout.stage.height + 23}>CENSUS YEAR LABELS · 2050* IS SPECULATIVE</text>
	{/if}

	{#key chapterVisualKey}
	<g class="edge-layer">
		{#each activeEdges as edge, edgeIndex (edge.id)}
			{@const category = categoryById[edge.categoryId]}
			{@const year = yearById[edge.yearId]}
			{@const start = networkLayout.categoryPoints[edge.categoryId]}
			{@const end = networkLayout.yearPoints[edge.yearId]}
			{@const categoryFocusEdge = inspectedCategoryId === edge.categoryId}
			{@const lineFocusEdge = inspectedEdge?.id === edge.id}
			{@const exhibitSupplement = edge.provenance === 'prior physical exhibition mapping'}
			{@const emphasis = rolesForEdge(edge.id)}
			{@const role = chapter && chapter !== 'opening' ? chapterRole(emphasis, chapter) : undefined}
			{@const edgeEnabled = activeInteractionEnabled && (!role || role === 'current')}
			{@const chapterOneIsVisible = openingActive || effectMode === 'chapter1' || chapter && chapter !== 'opening' && emphasis.includes('chapter1') && role !== 'unrevealed'}
			{@const chapter1SourceEdge = chapterOneIsVisible && phase2EdgeIds.has(edge.id)}
			{@const chapter1ExhibitionBlack = chapterOneIsVisible && exhibitSupplement && edge.categoryId === 'black'}
			{@const chapter1FocusEdge = chapter1SourceEdge || chapter1ExhibitionBlack}
			{@const diffuseHaloEligible = Boolean(phase2EdgeIds.has(edge.id) && edge.categoryId === 'mixed-black' || exhibitSupplement && edge.categoryId === 'black')}
			{@const diffuse = chapterOneEffectActive && Boolean(chapter1SourceEdge && edge.categoryId === 'mixed-black' || chapter1ExhibitionBlack)}
			{@const crisp = chapterOneEffectActive && chapter1SourceEdge && edge.categoryId !== 'mixed-black'}
			{@const shuffled = chapter === 'chapter2' && role === 'current'}
			{@const color = diffuse ? (diffuseGradient ? `url(#diffuse-gradient-${edge.id})` : visual.diffuse) : crisp ? visual.crisp : chapter === 'chapter2' && phase3CategoryIds.includes(edge.categoryId) ? shuffledColors[edge.categoryId] : category.color}
			{@const baseOpacity = role ? narrativeVisual[role] : effectMode === 'chapter1' ? (chapter1FocusEdge ? (diffuse ? visual.diffuseOpacity : visual.crispOpacity) : visual.chapter1ContextOpacity) : visual.neutralOpacity}
			{@const edgeOpacity = edgeEnabled && (categoryFocusEdge || lineFocusEdge) ? 1 : inspectedEdge ? baseOpacity * 0.72 : inspectedCategoryId ? Math.min(baseOpacity, visual.categoryFocusContextOpacity) : baseOpacity}
			{@const evidenceRelevant = Boolean(evidenceAssociation?.relatedYearIds.includes(edge.yearId) || evidenceAssociation?.relatedCategoryIds.includes(edge.categoryId))}
			{@const activeHaloOpacity = (role ? narrativeVisual.currentHalo * visual.diffuseHaloOpacity * baseOpacity / narrativeVisual.current : visual.diffuseHaloOpacity) * (inspected && !categoryFocusEdge && !lineFocusEdge ? 0.48 : 1)}
			{@const haloOpacity = diffuse || chapterOneHaloReceding ? activeHaloOpacity : 0}
			{@const chapter3ArrivalIndex = islandArrivalIndexByEdgeId.get(edge.id) ?? 0}
			{@const chapter3LineDelay = narrativeMotion.territorialCategoryLineDelay + narrativeMotion.territorialArcStagger * chapter3ArrivalIndex}
			{@const growing = !reducedMotion && (openingActive || activeChapterEntering && chapter === 'chapter1' && role === 'current')}
			{#if growing}
				<clipPath id={`chapter-growth-${edge.id}`} transform={`translate(${start.x} ${start.y}) rotate(${Math.atan2(end.y - start.y, end.x - start.x) * 180 / Math.PI})`}>
					<rect class={openingActive ? 'opening-edge-growth' : 'chapter-growth'} class:blue-growth={!openingActive && Boolean(crisp)} data-opening-edge-id={openingActive ? edge.id : undefined} style={openingActive ? `--opening-edge-delay:${edgeIndex * motion.openingEdgeStaggerMs}ms;--opening-edge-duration:${motion.openingEdgeDurationMs}ms` : undefined} x="-28" y="-28" width={Math.hypot(end.x - start.x, end.y - start.y) + 56} height="56" />
				</clipPath>
			{/if}
			{#if diffuseHaloEligible}
				{#each diffuseGlowWidths as glowWidth, glowIndex (`${edge.id}-${glowWidth}`)}
					{@const layerAlpha = (20 + (8 - glowWidth) * 10) / 255}
					{@const layerOpacity = haloOpacity * layerAlpha}
					<line class="edge-halo" class:chapter1-halo-receding={chapterOneHaloReceding} data-reveal-role={role} data-chapter1-halo={diffuse ? 'active' : chapterOneHaloReceding ? 'receding' : 'inactive'} data-glow-width={glowWidth} style={chapterOneHaloReceding ? `--halo-opacity:${layerOpacity};--chapter-memory:${narrativeMotion.memory}ms` : undefined} x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke={diffuseGradient && chapterOneEffectActive ? color : visual.diffuse} stroke-width={glowWidth * visual.diffuseHaloWidth / 8} filter={glowIndex === 0 ? 'url(#diffuse-halo)' : undefined} opacity={layerOpacity} clip-path={growing ? `url(#chapter-growth-${edge.id})` : undefined} aria-hidden="true" />
				{/each}
			{/if}
			<line
				class="data-edge"
				data-source-edge-id={edge.id}
				data-evidence-location={evidenceLocated && evidenceRelevant ? 'existing-adjacency-not-verification' : undefined}
				data-reveal-role={role}
				class:line-focus-edge={lineFocusEdge}
				class:diffuse-edge={diffuse}
				class:crisp-edge={crisp}
				class:category-focus-edge={categoryFocusEdge}
				class:exhibition-edge={exhibitSupplement}
				class:shuffle-edge={shuffled}
				class:chapter3-category-year-line={chapter === 'chapter3' && narrativePhase === 'enter' && chapterEdges.chapter3.has(edge.id)}
				style={chapter === 'chapter3' && chapterEdges.chapter3.has(edge.id) ? `--territorial-edge-delay:${chapter3LineDelay}ms` : undefined}
				x1={start.x}
				y1={start.y}
				x2={end.x}
				y2={end.y}
				stroke={color}
				stroke-width={lineFocusEdge || categoryFocusEdge ? visual.selectedLineWidth : visual.dataLineWidth}
				opacity={evidenceExamining && evidenceRelevant ? Math.max(edgeOpacity, baseOpacity) : evidenceExamining && !chapter1FocusEdge ? edgeOpacity * 0.35 : edgeOpacity}
				clip-path={growing ? `url(#chapter-growth-${edge.id})` : undefined}
				aria-hidden="true"
			/>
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
				aria-label={`${category.label} to ${year.year}, ${exhibitSupplement ? 'prior exhibition mapping, year-level equivalence unverified' : `2024 source-derived edge, present in ${edge.rawDrawRecordIds.length} raw draw records`}`}
				aria-pressed={selectedEdgeId === edge.id}
				onfocus={(event) => previewKeyboard(event, { kind: 'edge', id: edge.id })}
				onblur={() => (keyboardPreview = undefined)}
				onclick={(event) => clickEdge(event, edge.id)}
				onkeydown={(event) => activate(event, { kind: 'edge', id: edge.id })}
			/>
		{/each}
	</g>

	{#if chapter === 'chapter3' || ending}
		<g class="territorial-layer" class:ending-trace={ending} aria-label="2024 source-derived Island-to-Category visual relationships; Census verification not asserted">
			{#each sourceIslandCategoryLinks as link, index (link.id)}
				{@const category = categoryById[link.categoryId]}
				{@const point = networkLayout.categoryPoints[link.categoryId]}
				{@const control1X = link.anchor.x + (point.x - link.anchor.x) * 0.3}
				{@const control1Y = link.anchor.y + (point.y - link.anchor.y) * 0.3 - 60}
				{@const control2X = link.anchor.x + (point.x - link.anchor.x) * 0.7}
				{@const control2Y = link.anchor.y + (point.y - link.anchor.y) * 0.7 - 60}
				<path class="territorial-arc" class:territorial-entering={activeChapterEntering && chapter === 'chapter3'} class:evidence-island-context={evidenceExamining && Boolean(evidenceAssociation?.relatedCategoryIds.includes(link.categoryId))} data-island-label={link.islandLabel} data-linked-category-id={link.categoryId} data-category-year-edge-ids={link.categoryYearEdgeIds.join(' ')} data-source-record-count={link.rawDrawRecordIds.length} style={`--arc-delay:${narrativeMotion.territorialArcStartDelay + index * narrativeMotion.territorialArcStagger}ms;--island-link-color:${category.color}`} d={`M${link.anchor.x} ${link.anchor.y} C${control1X} ${control1Y}, ${control2X} ${control2Y}, ${point.x} ${point.y}`} aria-label={`${link.islandLabel} to ${category.label}; 2024 source visual mapping, Census relationship not independently verified`} />
			{/each}
			{#each sourceIslandAnchors as anchor (anchor.id)}
				<circle class="territorial-anchor" data-island-anchor-label={anchor.label} cx={anchor.x} cy={anchor.y} r="6" fill={anchor.color} />
				<text class="territorial-anchor-label" x={anchor.x} y={anchor.y - 10} text-anchor="middle">{anchor.label}</text>
			{/each}
			<text class="editorial-layer-label" x={networkLayout.stage.width - 24} y="72" text-anchor="end">2024 ISLAND → CATEGORY · CENSUS STATUS UNVERIFIED</text>
		</g>
	{/if}

	{#if chapter === 'chapter4' || ending}
		{@const future = networkLayout.yearPoints['year-2050']}
		{@const futureYears = speculativeFutureYears.map((year) => ({ ...year, x: future.x + year.offsetX, y: future.y + year.offsetY }))}
		<g class="speculative-layer" class:ending-layer={ending} aria-label="Imagined future relationships, not Census history">
			{#each speculativeCategoryIds as categoryId, index (categoryId)}
				{@const point = networkLayout.categoryPoints[categoryId]}
				<line class="speculative-branch" style={`--branch-delay:${index * 180}ms`} x1={point.x} y1={point.y} x2={future.x} y2={future.y} />
				{#each futureYears as futureYear, futureIndex (futureYear.id)}
					<line class="speculative-branch speculative-future-branch" data-speculative-branch={futureYear.id} style={`--branch-delay:${(index * futureYears.length + futureIndex) * 90}ms`} x1={point.x} y1={point.y} x2={futureYear.x} y2={futureYear.y} />
				{/each}
			{/each}
			<circle class="speculative-pulse" cx={future.x} cy={future.y} r="12" />
			{#each futureYears as futureYear (futureYear.id)}
				<g class="speculative-future-marker" data-speculative-year={futureYear.id}>
					<circle cx={futureYear.x} cy={futureYear.y} r="6" />
					<text x={futureYear.x} y={futureYear.y + 22} text-anchor="middle">{futureYear.label}</text>
				</g>
			{/each}
			<text class="editorial-layer-label speculative-label" x={future.x} y={future.y - 36} text-anchor="end">IMAGINED · NOT A CENSUS YEAR</text>
			<text class="editorial-layer-label speculative-label speculative-extension-label" x="2350" y="72" text-anchor="end">IMAGINED FUTURE · NOT CENSUS HISTORY</text>
		</g>
	{/if}

	<g class="category-layer">
		{#each activeCategories as category (category.id)}
			{@const point = networkLayout.categoryPoints[category.id]}
			{@const labelLines = layoutPreset === 'A' ? category.labelLines : [networkLayout.preset.categoryLabel.displayLabels?.[category.id] ?? category.label]}
			{@const labelY = point.y + networkLayout.preset.categoryLabel.offsetY - (labelLines.length - 1) * networkLayout.preset.categoryLabel.lineStep}
			{@const emphasis = (Object.keys(chapterCategories) as Chapter[]).filter((key) => chapterCategories[key].has(category.id))}
			{@const role = chapter && chapter !== 'opening' ? chapterRole(emphasis, chapter) : undefined}
			{@const categoryEnabled = activeInteractionEnabled && (!role || role === 'current')}
			<g data-category-id={category.id} data-reveal-role={role} opacity={role ? narrativeVisual[role] : undefined} class:inactive-hit={!categoryEnabled} role="button" tabindex={categoryEnabled ? 0 : -1} aria-hidden={categoryEnabled ? undefined : true} aria-label={`Focus category ${category.label}`} aria-pressed={selectedCategoryId === category.id}
				onfocus={(event) => previewKeyboard(event, { kind: 'category', id: category.id })}
				onblur={() => (keyboardPreview = undefined)}
				onclick={() => lock({ kind: 'category', id: category.id })}
				onkeydown={(event) => activate(event, { kind: 'category', id: category.id })}>
			<circle class="category-hit" cx={point.x} cy={point.y} r="11" aria-hidden="true" />
			<circle class="category-node" class:diffuse-node={chapterOneEffectActive && (category.id === 'mixed-black' || category.id === 'black')} class:crisp-node={chapterOneEffectActive && phase2CategoryIds.has(category.id)} class:shuffle-node={chapter === 'chapter2' && role === 'current'} class:inspected-node={inspectedCategoryId === category.id || selectedCategoryId === category.id} class:line-endpoint={inspectedEdge?.categoryId === category.id} cx={point.x} cy={point.y} r={layoutPreset === 'A' ? 2.2 : 4} aria-hidden="true" style={`--source-category-color:${chapter === 'chapter2' ? shuffledColors[category.id] : category.color}`} />
			<text class="category-label" class:evidence-label={evidenceLocated && Boolean(evidenceAssociation?.relatedCategoryIds.includes(category.id))} class:inspected={inspectedCategoryId === category.id} x={point.x} y={labelY} text-anchor="middle" style={`font-size:${networkLayout.preset.categoryLabel.fontSize}px`}>
				{#each labelLines as line, index (index)}
					<tspan x={point.x} dy={index === 0 ? 0 : networkLayout.preset.categoryLabel.lineStep}>{line}</tspan>
				{/each}
			</text>
			</g>
		{/each}
	</g>

	<g class="year-layer">
		{#each activeYears as year (year.id)}
			{@const point = networkLayout.yearPoints[year.id]}
			{@const emphasis = (Object.keys(chapterYears) as Chapter[]).filter((key) => chapterYears[key].has(year.id))}
			{@const role = chapter && chapter !== 'opening' ? chapterRole(emphasis, chapter) : undefined}
			{@const yearEvidence = Boolean(evidenceAssociation?.relatedYearIds.includes(year.id))}
			<g data-year-id={year.id} data-reveal-role={role} class:evidence-year={yearEvidence && evidenceTrace} opacity={evidenceLocated && yearEvidence ? 1 : role && role !== 'current' ? narrativeVisual.yearSkeleton : undefined}>
			<path class="year-tick" class:connected-year={inspectedYearIds.has(year.id)} class:context-year={Boolean(inspectedCategoryId) && !inspectedYearIds.has(year.id)} d={`M${point.x} ${point.y - 7} v14`} />
			<circle class:speculative-node={year.role === 'speculative-marker'} class:connected-year={inspectedYearIds.has(year.id)} class:context-year={Boolean(inspectedCategoryId) && !inspectedYearIds.has(year.id)} class="year-node" cx={point.x} cy={point.y} r={layoutPreset === 'A' ? 1.6 : 3.5} />
			<text class="year-label" class:evidence-label={evidenceLocated && Boolean(evidenceAssociation?.relatedYearIds.includes(year.id))} class:connected-year={inspectedYearIds.has(year.id)} class:context-year={Boolean(inspectedCategoryId) && !inspectedYearIds.has(year.id)} x={point.x} y={point.y + networkLayout.preset.yearLabel.offsetY} text-anchor="middle" style={`font-size:${networkLayout.preset.yearLabel.fontSize}px`}>{year.year}{year.role === 'speculative-marker' ? '*' : ''}</text>
			{#if yearEvidence && evidenceTrace}<rect class="evidence-year-hit" x={point.x - 18} y={point.y - 12} width="36" height="42" fill="transparent" role="button" tabindex="0" aria-label={`Open evidence for Census ${year.year}: ${evidenceAssociation?.label}`} onclick={() => onEvidenceOpen(year.id)} onkeydown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onEvidenceOpen(year.id); } }} />{/if}
			</g>
		{/each}
	</g>
	{#if evidenceAssociation && evidenceLocated}
		<g class="evidence-reference-layer" aria-label="Document references; not verified graph edges">
			{#each [...evidenceAssociation.relatedYearIds, ...evidenceAssociation.relatedCategoryIds] as referenceId (referenceId)}
				{@const point = networkLayout.yearPoints[referenceId] ?? networkLayout.categoryPoints[referenceId]}
				<g class="evidence-reference" data-evidence-reference={referenceId} role="button" tabindex={evidenceTrace ? 0 : -1} aria-label={`Reopen evidence: ${evidenceAssociation.label}; ${evidenceAssociation.associationType}`} onclick={() => { if (evidenceTrace) onEvidenceOpen(referenceId); }} onkeydown={(event) => { if (evidenceTrace && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onEvidenceOpen(referenceId); } }}>
					<rect x={point.x - 35} y={point.y + 33} width="70" height="28" fill="#111315" />
					<text x={point.x} y={point.y + 51} text-anchor="middle" fill="#e0cf9a" font-size="11">{evidenceAssociation.associationType === 'contextual' ? 'CONTEXT' : 'DOCUMENT'}</text>
				</g>
			{/each}
		</g>
	{/if}
	{/key}
</svg>

{#snippet focusPanel()}
{#if panelCategory}
	<section class="category-focus-panel" style={`--focus-category-color:${panelCategory.color}`} aria-label="Network focus">
		{#if selection}<button class="clear-network-focus" onclick={() => { svg.focus(); clear(); }}>Clear focus</button>{/if}
		<div aria-live="polite" aria-atomic="true" data-focus-kind={inspectedEdge ? 'edge' : 'category'}>
		{#if inspectedEdge}
			<span class="focus-panel-kicker">CATEGORY–YEAR RELATIONSHIP</span>
			<h2>{panelCategory.label} · {yearById[inspectedEdge.yearId].year}</h2>
			<p class="focus-panel-caveat">{inspectedEdge.provenance === 'prior physical exhibition mapping' ? 'Prior-exhibition curatorial mapping · Year-level Census equivalence unverified.' : '2024 script-derived connection · Census classification not independently verified.'}</p>
		{:else}
		<span class="focus-panel-kicker">CATEGORY FOCUS · {inspectedCategoryEdges.length} CONNECTIONS</span>
		<h2>{panelCategory.label}</h2>
		<div class="focus-panel-provenance">
			{#if inspectedScriptEdgeCount}<span>{inspectedScriptEdgeCount} · 2024 SCRIPT</span>{/if}
			{#if inspectedExhibitionEdgeCount}<span class="focus-exhibition-count">{inspectedExhibitionEdgeCount} · PRIOR EXHIBITION</span>{/if}
		</div>
		<p class="focus-panel-caveat">{inspectedExhibitionEdgeCount ? 'Prior-exhibition mappings; year-level Census equivalence is unverified.' : '2024 source-derived relationships; historical equivalence is unverified.'}</p>
		<ol class="focus-year-list" aria-label="Connected year labels">
			{#each inspectedConnectedYears as edge (edge.id)}
				{@const exhibitionMapping = edge.provenance === 'prior physical exhibition mapping'}
				<li class:exhibition-year={exhibitionMapping} aria-label={`${yearById[edge.yearId].year}${exhibitionMapping ? ', prior exhibition mapping, year-level equivalence unverified' : ', 2024 source-derived edge'}`}>{yearById[edge.yearId].year}</li>
			{/each}
		</ol>
		{/if}
		</div>
		{#if focusHasEvidence}<button class="focus-evidence-command" onclick={() => onEvidenceOpen(inspectedEdge?.yearId ?? inspectedCategoryId)}>Document context: {evidenceAssociation?.label}</button>{/if}
	</section>
{/if}
{/snippet}

{#if !artworkView}
	<div class="network-readout" aria-live="polite">
		<span class="readout-hint">{categories.length} source labels · {years.length - 1} historical years · 1 speculative marker · {sourceScriptEdges.length} 2024-script edges + {edges.length - sourceScriptEdges.length} prior-exhibition mappings</span>
	</div>
{/if}