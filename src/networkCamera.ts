import type { EvidenceFrame } from './data/evidenceFrames';
import { displayEdges, sourceIslandAnchors, sourceIslandCategoryLinks } from './data/sourceDerived2024';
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

export function chapterOneLineCamera(layout: ReturnType<typeof createNetworkLayout>, edgeId: string, position: number): CameraBox | undefined {
	const edge = displayEdges.find(({ id, yearId }) => id === edgeId && yearId === 'year-1930');
	if (!edge) return undefined;
	const start = layout.categoryPoints[edge.categoryId];
	const end = layout.yearPoints[edge.yearId];
	const width = layout.stage.width * 0.9;
	const height = layout.stage.height * 0.9;
	const focusX = start.x + (end.x - start.x) * position;
	const focusY = start.y + (end.y - start.y) * position;
	return [focusX - width / 2, focusY - height / 2, width, height];
}

export function chapterTwoFocusEdge(shot: EvidenceFrame['chapterTwoShot']) {
	if (shot === 'race' || shot === 'community') return 'edge-mexican-year-1930';
	if (shot === 'naming') return 'edge-indian-year-1930';
	if (shot === 'sample') return 'edge-mexican-year-1970';
	if (shot === 'origin') return 'edge-mexican-mexican-american-chicano-year-1980';
}

export function chapterTwoLineCamera(layout: ReturnType<typeof createNetworkLayout>, edgeId: string, target: CameraBox): CameraBox | undefined {
	const edge = displayEdges.find(({ id }) => id === edgeId);
	if (!edge) return undefined;
	const category = layout.categoryPoints[edge.categoryId];
	return [category.x - target[2] * 0.34, category.y - target[3] * 0.32, target[2], target[3]];
}

// Frame the referenced endpoints in the left half of the landscape reading layout.
export function landscapeReadingCamera(
	layout: ReturnType<typeof createNetworkLayout>, frame: EvidenceFrame, desktop: CameraBox,
	viewportWidth: number, viewportHeight: number, edgeId?: string,
): CameraBox {
	const edge = displayEdges.find(({ id }) => id === (edgeId ?? chapterTwoFocusEdge(frame.chapterTwoShot)));
	const categoryIds = new Set([...frame.relatedCategoryIds, ...(edge ? [edge.categoryId] : [])]);
	const yearIds = new Set([...(frame.cameraYearIds ?? frame.relatedYearIds), ...(edge ? [edge.yearId] : [])]);
	if (frame.chapterTwoShot === 'absence') yearIds.add('year-1930');
	if (frame.chapterTwoShot === 'sample' || frame.chapterTwoShot === 'origin') {
		categoryIds.add('mexican');
		categoryIds.add('mexican-mexican-american-chicano');
		yearIds.add('year-1970');
		yearIds.add('year-1980');
	}
	const points = [
		...Array.from(categoryIds, id => layout.categoryPoints[id]),
		...Array.from(yearIds, id => layout.yearPoints[id]),
	];
	if (frame.frameId === 'hawaii-federal-census-1900') {
		const hawaiianRoute = sourceIslandCategoryLinks.find(link => link.islandLabel === 'Hawaii' && link.categoryId === 'hawaiian');
		if (hawaiianRoute) points.push(hawaiianRoute.anchor, layout.categoryPoints.hawaiian);
	}
	if (frame.cameraComposition === 'island-boundary') {
		points.push(...sourceIslandCategoryLinks.filter(link => categoryIds.has(link.categoryId)).map(link => link.anchor));
	}
	if (!points.length) return desktop;

	const left = Math.min(...points.map(({ x }) => x));
	const right = Math.max(...points.map(({ x }) => x));
	const top = Math.min(...points.map(({ y }) => y));
	const bottom = Math.max(...points.map(({ y }) => y));
	const graphWidth = viewportWidth / 2 - 48;
	const graphHeight = viewportHeight - 122;
	const scale = Math.min(graphWidth / Math.max(right - left + 280, 620), graphHeight / Math.max(bottom - top + 185, 530));
	if (!(scale > 0)) return desktop;
	const width = viewportWidth / scale;
	const height = viewportHeight / scale;
	const visibleCenterY = (76 + viewportHeight - 46) / 2;
	return [(left + right) / 2 - width / 4, (top + bottom) / 2 - visibleCenterY / scale, width, height];
}

export function evidenceCameraBox(layout: ReturnType<typeof createNetworkLayout>, frame?: EvidenceFrame, edgeId?: string): CameraBox {
	const { width, height } = layout.stage;
	if (!frame) return [0, 0, width, height];
	if (frame.frameId === 'hawaii-federal-census-1900') {
		const year = layout.yearPoints['year-1900'];
		const route = sourceIslandCategoryLinks.find(link => link.islandLabel === 'Hawaii' && link.categoryId === 'hawaiian');
		if (route) {
			const category = layout.categoryPoints.hawaiian;
			const cameraWidth = width * .91;
			const cameraHeight = height * .91;
			const focusX = (Math.min(year.x, route.anchor.x, category.x) + Math.max(year.x, route.anchor.x, category.x)) / 2;
			return [focusX - cameraWidth * .34, (route.anchor.y + year.y - cameraHeight) / 2, cameraWidth, cameraHeight];
		}
	}
	if (frame.frameId === '1930-enumerator-rules') {
		const category = layout.categoryPoints['mixed-black'];
		const year = layout.yearPoints['year-1920'];
		const cameraWidth = width * 0.84;
		const cameraHeight = height * 0.84;
		return [category.x - cameraWidth * 0.44, (category.y + year.y) / 2 - cameraHeight * 0.52, cameraWidth, cameraHeight];
	}
	const lineTarget = edgeId && chapterOneLineCamera(layout, edgeId, 0.85);
	if (lineTarget) return lineTarget;
	if (frame.chapterTwoShot === 'race' || frame.chapterTwoShot === 'naming' || frame.chapterTwoShot === 'community' || frame.chapterTwoShot === 'absence') {
		// The photograph keeps the 1930 graph location; the absence shifts toward the 1940 year marker.
		const edge = displayEdges.find(({ id }) => id === (frame.chapterTwoShot === 'naming' ? 'edge-indian-year-1930' : 'edge-mexican-year-1930'));
		if (edge) {
			const category = layout.categoryPoints[edge.categoryId];
			const year = layout.yearPoints[edge.yearId];
			const scale = 0.75;
			const absenceYearShift = frame.chapterTwoShot === 'absence' ? (layout.yearPoints['year-1940'].x - year.x) * 1.15 : 0;
			const focusX = category.x + (year.x - category.x) * 0.7 + absenceYearShift;
			const focusY = category.y + (year.y - category.y) * 0.5;
			// Leave the selected edge to the left of landscape evidence panels.
			return [focusX - width * scale * 0.3, focusY - height * scale * 0.5, width * scale, height * scale];
		}
	}
	if (frame.chapterTwoShot === 'sample' || frame.chapterTwoShot === 'origin') {
		const points = [
			layout.categoryPoints.mexican, layout.yearPoints['year-1970'],
			layout.categoryPoints['mexican-mexican-american-chicano'], layout.yearPoints['year-1980'],
		];
		const centerX = (Math.min(...points.map(({ x }) => x)) + Math.max(...points.map(({ x }) => x))) / 2;
		const centerY = (points[0].y + points[1].y) / 2;
		const scale = 0.82;
		return [centerX - width * scale * 0.31, centerY - height * scale / 2, width * scale, height * scale];
	}

	const points = frame.relatedCategoryIds.map((id) => layout.categoryPoints[id]);
	const yearPoints = (frame.cameraYearIds ?? frame.relatedYearIds).map((id) => layout.yearPoints[id]);
	if (frame.cameraComposition === 'category') {
		const point = points[0];
		const cameraWidth = width * (frame.chapterTwoShot === 'community' ? 0.75 : 0.78);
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
