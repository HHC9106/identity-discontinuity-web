import type { EvidenceFrame } from './data/evidenceFrames';
import { sourceIslandCategoryLinks } from './data/sourceDerived2024';
import type { createNetworkLayout } from './layout';

export type CameraBox = [number, number, number, number];

export function evidenceCameraBox(layout: ReturnType<typeof createNetworkLayout>, frame?: EvidenceFrame): CameraBox {
	const { width, height } = layout.stage;
	if (!frame) return [0, 0, width, height];
	const points = frame.relatedCategoryIds.map((id) => layout.categoryPoints[id]);
	const yearPoints = (frame.cameraYearIds ?? frame.relatedYearIds).map((id) => layout.yearPoints[id]);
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