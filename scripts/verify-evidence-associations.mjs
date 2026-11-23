import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { evidenceAssociations, evidenceDurations } from '../src/data/evidenceAssociations.ts';
import { categories, years, displayEdges, sourceIslandCategoryLinks } from '../src/data/sourceDerived2024.ts';

const categoryIds = new Set(categories.map(({ id }) => id));
const yearIds = new Set(years.filter(({ role }) => role !== 'speculative-marker').map(({ id }) => id));
const edgeIds = new Set(displayEdges.map(({ id }) => id));
const assetFiles = {
	census1930: 'census-1930-population-schedule.webp',
	census1970: 'census-1970-origin-race-questionnaire.webp',
	liliuokalani: 'loc-liliuokalani-portrait.webp',
	census2000: 'census-2000-origin-race-questions.webp',
};
for (const [chapter, association] of Object.entries(evidenceAssociations)) {
	assert(association.relatedYearIds.length + association.relatedCategoryIds.length > 0, `${chapter}: missing network location`);
	association.relatedYearIds.forEach((id) => assert(yearIds.has(id), `${chapter}: invalid or speculative year ${id}`));
	association.relatedCategoryIds.forEach((id) => assert(categoryIds.has(id), `${chapter}: invalid category ${id}`));
	association.relatedEdgeIds.forEach((id) => assert(edgeIds.has(id), `${chapter}: nonexistent edge ${id}`));
	assert.equal(association.relatedEdgeIds.length, 0, 'No edge-level documentary verification has been established in this release.');
	assert(association.locateDelay < association.examineDelay && association.examineDelay < association.recedeDelay && association.recedeDelay < evidenceDurations[chapter]);
	assert(['directEvidence', 'contextual', 'editorial'].includes(association.associationType));
	assert(association.verifiedClaim && association.rightsStatus && new URL(association.sourceUrl).protocol === 'https:');
	for (const [yearId, sourceUrl] of Object.entries(association.yearSourceUrls ?? {})) {
		assert(association.relatedYearIds.includes(yearId));
		assert.equal(new URL(sourceUrl).protocol, 'https:');
	}
	const crop = association.detailCrop;
	assert(crop.left >= 0 && crop.top >= 0 && crop.width > 0 && crop.height > 0 && crop.left + crop.width <= 1 && crop.top + crop.height <= 1);
	await access(new URL(`../public/archives/${assetFiles[association.archivalItemId]}`, import.meta.url));
}
assert(sourceIslandCategoryLinks.some(({ categoryId }) => categoryId === evidenceAssociations.chapter3.relatedCategoryIds[0]));
const opening = await readFile(new URL('../src/App.svelte', import.meta.url), 'utf8');
assert(!opening.includes('opening-traces'));
console.log(JSON.stringify({ status: 'PASS', associations: 4, verifiedEdgeAssociations: 0, speculativeYearAssociations: 0, islandContextResolvesToExistingMapping: true }, null, 2));