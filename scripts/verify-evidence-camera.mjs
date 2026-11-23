import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
	const { evidenceFrames } = await server.ssrLoadModule('/src/data/evidenceFrames.ts');
	const { evidenceCameraBox, islandOpeningCamera } = await server.ssrLoadModule('/src/networkCamera.ts');
	const { archiveAssets } = await server.ssrLoadModule('/src/data/archiveAssets.ts');
	const { createNetworkLayout } = await server.ssrLoadModule('/src/layout.ts');
	const { categories, years, displayEdges, sourceIslandAnchors, sourceIslandCategoryLinks } = await server.ssrLoadModule('/src/data/sourceDerived2024.ts');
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
			assert(archiveAssets[frame.archivalItemId]);
			if (frame.showImage) {
				const filename = archiveAssets[frame.archivalItemId].imageUrl.split('/').at(-1);
				await access(new URL(`../public/archives/${filename}`, import.meta.url));
				assert.notEqual(frame.rightsStatus, 'text-only-image-uncleared');
			}
			const box = evidenceCameraBox(layout, frame);
			assert(box.every(Number.isFinite));
			assert(box[2] > 0 && box[3] > 0);
			assert(Math.abs(box[2] / box[3] - layout.stage.width / layout.stage.height) < 0.0001);
		}
	}
	const firstOrigin = evidenceFrames.chapter2.find(({ frameId }) => frameId === '1970-origin-field');
	const secondOrigin = evidenceFrames.chapter2.find(({ frameId }) => frameId === '1980-origin-field');
	assert.deepEqual(firstOrigin.relatedYearIds, ['year-1970']);
	assert.deepEqual(secondOrigin.relatedYearIds, ['year-1980']);
	assert.equal(firstOrigin.archivalItemId, 'census1970Origin');
	assert.equal(secondOrigin.archivalItemId, 'census1980');
	assert(firstOrigin.showImage && secondOrigin.showImage);
	assert.notDeepEqual(evidenceCameraBox(layout, firstOrigin), evidenceCameraBox(layout, secondOrigin));
	for (const frames of Object.values(evidenceFrames)) {
		assert.equal(frames[0].perspective, 'institutional');
		assert(frames.some((frame) => frame.perspective !== 'institutional' && frame.narrativeBridge));
	}
	const community = evidenceFrames.chapter2.find(({ frameId }) => frameId === 'lange-community-1936');
	assert(community.showImage && community.associationType === 'contextual');
	assert.deepEqual(community.relatedYearIds, []);
	const petition = evidenceFrames.chapter3.find(({ frameId }) => frameId === 'hawaiian-petition-1897');
	assert(petition.showImage && petition.rightsStatus === 'public-domain-marked');
	assert(evidenceFrames.chapter1.find(({ frameId }) => frameId === 'ng-shee-identity-record').visualBlocked);
	const origins = islandOpeningCamera(layout, 'origins');
	assert.equal(sourceIslandAnchors.length, 5);
	assert.equal(sourceIslandCategoryLinks.length, 7);
	sourceIslandAnchors.forEach(({ x, y }) => assert(x >= origins[0] && x <= origins[0] + origins[2] && y >= origins[1] && y <= origins[1] + origins[3]));
	assert.notDeepEqual(origins, islandOpeningCamera(layout, 'incoming'));
	assert.deepEqual(islandOpeningCamera(layout, 'network'), [0, 0, 1920, 1080]);
	assert.deepEqual(evidenceCameraBox(layout), [0, 0, 1920, 1080]);
	assert.equal(before, JSON.stringify({ layout, displayEdges }));
	console.log(JSON.stringify({ status: 'PASS', frames: ids.size, distinctOriginScans: true, institutionalAndLivedPairs: 4, petitionVersion: 'NARA 595390 / Public Domain Mark', sourceAnchors: 5, sourceIslandCurves: 7, geometryImmutable: true, cameraReturn: '0 0 1920 1080' }, null, 2));
} finally {
	await server.close();
}