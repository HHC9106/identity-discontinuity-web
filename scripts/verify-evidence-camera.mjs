import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { createServer } from 'vite';

const server = await createServer({ configLoader: 'runner', cacheDir: process.env.ID_QC_CACHE_DIR, server: { middlewareMode: true }, appType: 'custom' });
try {
	const { evidenceFrames } = await server.ssrLoadModule('/src/data/evidenceFrames.ts');
	const { evidenceCameraBox, islandOpeningCamera, landscapeReadingCamera } = await server.ssrLoadModule('/src/networkCamera.ts');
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
	const originBox = evidenceCameraBox(layout, firstOrigin);
	assert.deepEqual(originBox, evidenceCameraBox(layout, secondOrigin));
	assert.deepEqual(
		landscapeReadingCamera(layout, firstOrigin, originBox, 844, 390),
		landscapeReadingCamera(layout, secondOrigin, originBox, 844, 390),
	);
	for (const frames of Object.values(evidenceFrames)) {
		assert(frames.some((frame) => frame.perspective === 'institutional'));
		assert(frames.some((frame) => frame.perspective !== 'institutional' && frame.narrativeBridge));
	}
	const community = evidenceFrames.chapter2.find(({ frameId }) => frameId === 'lange-community-1936');
	assert(community.showImage && community.associationType === 'contextual');
	assert.deepEqual(community.relatedYearIds, []);
	const chapterTwo = evidenceFrames.chapter2;
	assert.deepEqual(chapterTwo.map(({ chapterTwoShot }) => chapterTwoShot), ['race', 'community', 'absence', 'sample', 'origin']);
	assert(displayEdges.some(({ id }) => id === 'edge-mexican-year-1930'));
	assert(displayEdges.some(({ id }) => id === 'edge-mexican-year-1970'));
	assert(displayEdges.some(({ id }) => id === 'edge-mexican-mexican-american-chicano-year-1980'));
	assert(!displayEdges.some(({ id }) => id === 'edge-mexican-year-1940'));
	assert.deepEqual(chapterTwo[0].relatedYearIds, ['year-1930']);
	assert.deepEqual(chapterTwo[2].relatedYearIds, ['year-1940']);
	assert.deepEqual(evidenceCameraBox(layout, chapterTwo[0]), evidenceCameraBox(layout, chapterTwo[1]));
	const communityBox = evidenceCameraBox(layout, chapterTwo[1]);
	const absenceBox = evidenceCameraBox(layout, chapterTwo[2]);
	assert.notDeepEqual(communityBox, absenceBox);
	assert.deepEqual(communityBox.slice(2), absenceBox.slice(2));
	assert(absenceBox[0] > communityBox[0]);
	assert.notDeepEqual(evidenceCameraBox(layout, chapterTwo[2]), evidenceCameraBox(layout, chapterTwo[3]));
	const petition = evidenceFrames.chapter3.find(({ frameId }) => frameId === 'hawaiian-petition-1897');
	assert(petition.showImage && petition.rightsStatus === 'public-domain-marked');
	assert.equal(evidenceFrames.chapter3[0].frameId, 'hawaii-federal-census-1900');
	assert.deepEqual(evidenceFrames.chapter4.map(({ frameId }) => frameId), [
		'1990-race-instructions', 'ryan-graham-1997', '2000-multiple-races',
	]);
	const chapterOne = evidenceFrames.chapter1;
	assert.deepEqual(chapterOne.map(({ frameId }) => frameId), [
		'1930-enumerator-rules', '1930-color', '1930-birthplace', 'wong-kim-ark-return', 'wong-kim-ark-decision',
	]);
	const selectedLine = 'edge-chinese-year-1930';
	const archiveBox = evidenceCameraBox(layout, chapterOne[1], selectedLine);
	assert.notDeepEqual(archiveBox, evidenceCameraBox(layout));
	for (const frame of chapterOne.slice(1)) assert.deepEqual(evidenceCameraBox(layout, frame, selectedLine), archiveBox);
	assert.notDeepEqual(evidenceCameraBox(layout, chapterOne[0]), archiveBox);
	assert.equal(chapterOne[0].associationType, 'contextual');
	assert.deepEqual(chapterOne[0].relatedCategoryIds, ['mixed-black']);
	assert.equal(evidenceFrames.chapter4.length, 3);
	assert.equal(evidenceFrames.chapter4.at(-1).frameId, '2000-multiple-races');
	for (const frame of chapterOne.slice(3)) {
		assert.equal(frame.associationType, 'contextual');
		assert.deepEqual(frame.relatedYearIds, []);
		assert.deepEqual(frame.relatedCategoryIds, []);
		assert.equal(frame.documentImages.length, 1);
		assert.equal(frame.rightsStatus, 'public-domain-marked');
	}
	assert.equal(chapterOne[0].documentImages.length, 2);
	for (const frame of chapterOne) {
		for (const image of frame.documentImages ?? []) {
			await access(new URL(`../public/archives/${image.file}`, import.meta.url));
			assert(image.alt && image.sourceUrl && image.rights);
		}
	}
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
