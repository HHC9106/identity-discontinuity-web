export const openingCamera = {
	centerX: 950,
	centerY: 590,
	closeWidth: 780,
	pullbackStartMs: 7050,
	pullbackEndMs: 10350,
	finishMs: 10800,
	edgeStaggerMs: 19,
	edgeDurationMs: 3550,
};

// Spread the entrances spatially while keeping each edge and its endpoints intact.
export function openingLineTiming(index: number, count: number) {
	const order = (index * 73) % count;
	const duration = order < 16 ? 1450 : openingCamera.edgeDurationMs;
	return `--opening-edge-delay:${order * openingCamera.edgeStaggerMs}ms;--opening-edge-duration:${duration}ms`;
}
