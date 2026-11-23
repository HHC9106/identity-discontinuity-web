import type { EvidenceFrame } from './data/evidenceFrames';
import { sourceIslandAnchors, sourceIslandCategoryLinks } from './data/sourceDerived2024';
import type { createNetworkLayout } from './layout';

export type CameraBox = [number, number, number, number];

export function islandOpeningCamera(layout: ReturnType<typeof createNetworkLayout>, shot: 'origins' | 'incoming' | 'network'): CameraBox {
	if (shot === 'network') return [0, 0, layout.stage.width, layout.stage.height];
	const left = Math.min(...sourceIslandAnchors.map(({ x }) => x));
	const right = Math.max(...sourceIslandAnchors.map(({ x }) => x));
	const top = Math.min(...sourceIslandAnchors.map(({ y }) => y));
	const width = Math.max(right - left + 240, layout.stage.width * (shot === 'origins' ? 0.58 : 0.85));
	const height = width * layout.stage.height / layout.stage.width;
	return [(left + right) / 2 - width / 2, top - (shot === 'origins' ? height * 0.24 : height * 0.1), width, height];
}

export function evidenceCameraBox(layout: ReturnType<typeof createNetworkLayout>, frame?: EvidenceFrame): CameraBox {
	const { width, height } = layout.stage;
	if (!frame) return [0, 0, width, height];
	const points = frame.relatedCategoryIds.map((id) => layout.categoryPoints[id]);
	const yearPoints = (frame.cameraYearIds ?? frame.relatedYearIds).map((id) => layout.yearPoints[id]);
	if (frame.cameraComposition === 'category') {
		const point = points[0];
		const cameraWidth = width * 0.78;
		return [point.x - cameraWidth * 0.36, point.y - height * 0.12, cameraWidth, cameraWidth * height / width];
	}
	if (frame.cameraComposition === 'island-boundary') {
		const anchors = sourceIslandCategoryLinks.filter((link) => frame.relatedCategoryIds.includes(link.categoryId)).map(({ anchor }) => anchor);
		const locations = [...points, ...anchors];
		const centerX = locations.reduce((sum, point) => sum + point.x, 0) / locations.length;
		const cameraWidth = width * 0.72;
		return [centerX - cameraWidth * 0.38, -height * 0.06, cameraWidth, cameraWidth * height / width];
	}
	const focusX = yearPoints.reduce((sum, point) => sum + point.x, 0) / yearPoints.length;
	const scale = frame.cameraComposition === 'year-comparison' ? 0.82 : frame.cameraComposition === 'year-context' ? 0.78 : 0.64;
	const cameraWidth = width * scale;
	const cameraHeight = height * scale;
	const focusY = yearPoints[0].y;
	return [focusX - cameraWidth * 0.36, focusY - cameraHeight * 0.79, cameraWidth, cameraHeight];
}