import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
	const { evidenceFrames } = await server.ssrLoadModule('/src/data/evidenceFrames.ts');
	const { evidenceCameraBox } = await server.ssrLoadModule('/src/networkCamera.ts');
	const { createNetworkLayout } = await server.ssrLoadModule('/src/layout.ts');
	const { categories, years, displayEdges } = await server.ssrLoadModule('/src/data/sourceDerived2024.ts');
	const layout = createNetworkLayout(categories.map(({ id }) => id), years, 'B');
	const before = JSON.stringify({ layout, displayEdges });
	const ids = new Set();
	for (const frames of Object.values(evidenceFrames)) {
		for (const frame of frames) {
			assert(!ids.has(frame.frameId));
			ids.add(frame.frameId);
			frame.relatedYearIds.forEach((id) => assert(layout.yearPoints[id] && id !== 'year-2050'));
			frame.relatedCategoryIds.forEach((id) => assert(layout.categoryPoints[id]));
			assert.equal(frame.relatedEdgeIds.length, 0);
			const box = evidenceCameraBox(layout, frame);
			assert(box.every(Number.isFinite));
			assert(box[2] > 0 && box[3] > 0);
			assert(Math.abs(box[2] / box[3] - layout.stage.width / layout.stage.height) < 0.0001);
		}
	}
	assert.deepEqual(evidenceFrames.chapter2[0].relatedYearIds, ['year-1970']);
	assert.deepEqual(evidenceFrames.chapter2[1].relatedYearIds, ['year-1980']);
	assert.equal(evidenceFrames.chapter2[1].showImage, false);
	assert.notDeepEqual(evidenceCameraBox(layout, evidenceFrames.chapter2[0]), evidenceCameraBox(layout, evidenceFrames.chapter2[1]));
	assert.deepEqual(evidenceCameraBox(layout), [0, 0, 1920, 1080]);
	assert.equal(before, JSON.stringify({ layout, displayEdges }));
	console.log(JSON.stringify({ status: 'PASS', frames: ids.size, chapter2SeparateYears: true, original1980ImageClaimed: false, geometryImmutable: true, cameraReturn: '0 0 1920 1080' }, null, 2));
} finally {
	await server.close();
}