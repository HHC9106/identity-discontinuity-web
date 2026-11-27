<script lang="ts">
	import portraitUrl from '../assets/opening/portrait.webp?url';
	import classificationUrl from '../assets/opening/classification.webp?url';
	import streetUrl from '../assets/opening/street.webp?url';
	import instructionsUrl from '../assets/opening/instructions.webp?url';

	export let onAssetError: () => void;
	// Fixed positions from the approved composition pair, in graph world units.
	const portrait = { id: 'portrait', href: portraitUrl, x: 600, y: 440, width: 239, height: 270, label: 'Queen Liliʻuokalani portrait with original handwritten inscription' };
	const classification = { id: 'classification', href: classificationUrl, x: 1023, y: 462.5, width: 188, height: 133, label: '1930 Census schedule, Color or race, shown with adjacent fields' };
	const street = { id: 'street', href: streetUrl, x: 1030, y: 490, width: 335, height: 214, label: 'Dorothea Lange’s 1936 photograph of the Mexican quarter in Los Angeles' };
	const instructions = { id: 'instructions', href: instructionsUrl, x: 628, y: 661, width: 382, height: 36, label: '2000 Census instruction, Mark one or more races' };
	const details = [portrait, classification, street, instructions];
</script>

<g class="opening-world" pointer-events="none" aria-label="Archival details">
	<defs>
		<radialGradient id="opening-local-contrast">
			<stop offset="0" stop-color="#111315" stop-opacity=".82" />
			<stop offset=".55" stop-color="#111315" stop-opacity=".56" />
			<stop offset="1" stop-color="#111315" stop-opacity="0" />
		</radialGradient>
		<filter id="opening-paper-feather" x="-15%" y="-15%" width="130%" height="130%">
			<feGaussianBlur stdDeviation="5" />
		</filter>
	</defs>
	<ellipse class="portrait-contrast" cx="698" cy="512" rx="124" ry="115"
		fill="url(#opening-local-contrast)" aria-hidden="true" />
	<ellipse class="table-contrast" cx="1117" cy="529" rx="143" ry="103"
		fill="url(#opening-local-contrast)" aria-hidden="true" />
	<ellipse class="street-contrast" cx="1204" cy="593" rx="158" ry="111"
		fill="url(#opening-local-contrast)" aria-hidden="true" />
	<ellipse class="question-contrast" cx={instructions.x + instructions.width / 2}
		cy={instructions.y + instructions.height / 2} rx="219" ry="39"
		fill="url(#opening-local-contrast)" aria-hidden="true" />
	{#each details as { id, href, x, y, width, height, label } (id)}
		{#if id === 'portrait' || id === 'classification'}
			<!-- The inset backing absorbs rear traces with the same fade as its scan. -->
			<rect class="archive-occlusion" data-occlusion={id}
				x={x + 9} y={y + 9} width={width - 18} height={height - 18}
				fill="#111315" fill-opacity=".86" filter="url(#opening-paper-feather)" aria-hidden="true" />
		{/if}
		<image class="archive-detail" data-detail={id}
			{href} onerror={onAssetError}
			{x} {y} {width} {height}>
			<title>{label}</title>
		</image>
	{/each}
	<text class="classification-label" x={classification.x} y={classification.y - 9} aria-hidden="true">1930 · Color or race</text>
</g>

<style>
	.archive-detail, .archive-occlusion, .classification-label, ellipse { animation-duration: 9100ms; animation-timing-function: ease-in-out; animation-fill-mode: both; }
	[data-detail='portrait'], [data-occlusion='portrait'] { animation-name: portrait; }
	[data-detail='classification'], [data-occlusion='classification'], .classification-label { animation-name: classification; }
	.classification-label { fill: #eee8d9; stroke: #111315; stroke-width: 3px; paint-order: stroke fill; font: 500 14px/1 "SFMono-Regular", Consolas, monospace; }
	[data-detail='street'] { animation-name: street; }
	[data-detail='instructions'] { animation-name: question; }
	.portrait-contrast { animation-name: portrait-contrast; }
	.table-contrast { animation-name: table-contrast; }
	.street-contrast { animation-name: street-contrast; }
	.question-contrast { animation-name: question; --question-peak: .65; }

	@keyframes portrait {
		0%, 23%, 94%, 100% { opacity: 0; }
		37%, 49% { opacity: .93; }
		61% { opacity: .48; }
		75% { opacity: .17; }
	}
	@keyframes classification {
		0%, 32%, 61%, 100% { opacity: 0; }
		44% { opacity: .62; }
		48%, 56% { opacity: .94; }
	}
	@keyframes street {
		0%, 43%, 97%, 100% { opacity: 0; }
		54% { opacity: .15; }
		72%, 87% { opacity: .89; }
	}
	@keyframes question {
		0%, 60%, 97%, 100% { opacity: 0; }
		73%, 88% { opacity: var(--question-peak, .9); }
	}
	@keyframes portrait-contrast {
		0%, 23%, 100% { opacity: 0; }
		37%, 58% { opacity: 1; }
		78% { opacity: .45; }
	}
	@keyframes table-contrast {
		0%, 32%, 78%, 100% { opacity: 0; }
		48%, 60% { opacity: .77; }
	}
	@keyframes street-contrast {
		0%, 49%, 100% { opacity: 0; }
		72%, 86% { opacity: .52; }
	}
</style>
