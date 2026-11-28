import { sourceIslandCategoryLinks } from '../data/sourceDerived2024';
import { narrativeMotion } from './narrative';

// The currently drawn arc reaches its category at the 75% CSS keyframe.
const arrivalFraction = .75;
export const territorialArcTimings = sourceIslandCategoryLinks.map((link, index) => {
	const start = narrativeMotion.territorialArcStartDelay + index * narrativeMotion.territorialArcStagger;
	// Guam and Northern Mariana share a category and complete their approach together.
	const first = sourceIslandCategoryLinks.findIndex(({ categoryId }) => categoryId === link.categoryId);
	const arrival = narrativeMotion.territorialArcStartDelay + first * narrativeMotion.territorialArcStagger
		+ narrativeMotion.territorialDraw * arrivalFraction;
	return { start, arrival, duration: (arrival - start) / arrivalFraction };
});

const settledHoldMs = 450;
export const territorialEvidenceEntryMs = Math.max(0, ...territorialArcTimings.map(({ start, arrival, duration }) =>
	Math.max(start + duration, arrival + narrativeMotion.territorialCategoryLineReveal),
)) + settledHoldMs;
