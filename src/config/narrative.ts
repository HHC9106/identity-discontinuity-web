export const chapterOrder = ['opening', 'chapter1', 'chapter2', 'chapter3', 'chapter4'] as const;
export type Chapter = typeof chapterOrder[number];

export function nextChapter(chapter: Chapter) {
	return chapterOrder[chapterOrder.indexOf(chapter) + 1];
}

export function revealRole(emphasis: readonly Chapter[], current: Chapter) {
	const index = chapterOrder.indexOf(current);
	if (emphasis.includes(current)) return 'current';
	if (index > 0 && emphasis.includes(chapterOrder[index - 1])) return 'previous';
	return chapterOrder.slice(0, Math.max(0, index - 1)).some((chapter) => emphasis.includes(chapter)) ? 'older' : 'unrevealed';
}

export const narrativeVisual = {
	current: 0.94,
	previous: 0.23,
	older: 0.1,
	unrevealed: 0.025,
	yearSkeleton: 0.44,
	currentHalo: 0.62,
};

export const narrativeMotion = {
	enter: 5400,
	redStart: 900,
	blueStart: 1450,
	lineGrowth: 3100,
	memory: 900,
	opening: 3400,
	chapterTitle: 2600,
	evidenceDuration: 2600,
	chapter2ShuffleDelay: 1280,
	chapter2ShuffleAccelerationDuration: ((1800 - 1280) * 1000) / 60,
	chapter2ShuffleSlowIntervalFrames: 20,
	chapter2ShuffleFastIntervalFrames: 3,
	territorialDraw: 2200,
	territorialArcStartDelay: 1700,
	territorialArcStagger: 110,
	territorialCategoryLinePause: 200,
	territorialCategoryLineDelay: 4100,
	territorialCategoryLineReveal: 420,
	speculativeDraw: 1800,
};

export function chapter2ShuffleIntervalMs(elapsedSinceShuffleStart: number) {
	const progress = Math.min(1, Math.max(0, elapsedSinceShuffleStart / narrativeMotion.chapter2ShuffleAccelerationDuration));
	const intervalFrames = narrativeMotion.chapter2ShuffleSlowIntervalFrames +
		(narrativeMotion.chapter2ShuffleFastIntervalFrames - narrativeMotion.chapter2ShuffleSlowIntervalFrames) * progress;
	return Math.round(Math.floor(intervalFrames) * (1000 / 60));
}

export const chapterTiming: Record<Exclude<Chapter, 'opening'>, { enter: number; evidenceDelay: number }> = {
	chapter1: { enter: 8800, evidenceDelay: 6100 },
	chapter2: { enter: 5600, evidenceDelay: 2900 },
	chapter3: { enter: 7800, evidenceDelay: 5000 },
	chapter4: { enter: 4700, evidenceDelay: 1900 },
};

export interface NarrativeSource {
	label: string;
	url: string;
}

export interface ChapterEditorial {
	number: string;
	title: string;
	line: string;
	evidence: string;
	question: string;
	archiveLabel: string;
	archiveFragment: string[];
	archiveAssetId: keyof typeof import('../data/archiveAssets').archiveAssets;
	sources: NarrativeSource[];
}

export const chapterCopy: Record<Exclude<Chapter, 'opening'>, ChapterEditorial> = {
	chapter1: {
		number: '01',
		title: 'Nationality vs Color',
		line: 'Why did different ideas of identity share one racial question?',
		evidence: 'In 1930, enumerators were told to stop using “Mulatto.” A person of mixed Black and White lineage was to be recorded as Black, while “Mexican” appeared as a race for the first and only time.',
		question: 'The art places diffuse color relationships beside crisp national-origin lines. This is a situated comparison, not one rule applied uniformly across every era.',
		archiveLabel: 'TEXT TRANSCRIPTION · 1930 CENSUS',
		archiveFragment: ['COLOR OR RACE', '“Mexican” listed as a race'],
		archiveAssetId: 'census1930',
		sources: [{ label: 'U.S. Census Bureau · 1930 questionnaires', url: 'https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.1930_Census.html' }],
	},
	chapter2: {
		number: '02',
		title: 'Origin vs Descent',
		line: 'When does origin become race, ethnicity, or something else?',
		evidence: 'In 1970, a separate Spanish-origin/descent question went to a five-percent sample. In 1980, the question was asked of all respondents. These administrative changes do not describe how people themselves understood identity.',
		question: 'The color shuffle follows the 2024 animation; category–year endpoints remain fixed. Race and Hispanic origin are not treated here as a single question.',
		archiveLabel: 'QUESTION WORDING · 1970 / 1980',
		archiveFragment: ['1970 · ORIGIN OR DESCENT', '5% SAMPLE → 1980 · ALL RESPONDENTS'],
		archiveAssetId: 'census1970',
		sources: [
			{ label: 'U.S. Census Bureau · 1970 questionnaires', url: 'https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.1970_Census.html' },
			{ label: 'U.S. Census Bureau · 1980 questionnaires', url: 'https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.1980_Census.html' },
		],
	},
	chapter3: {
		number: '03',
		title: 'Beyond the Border',
		line: 'Where does the boundary of a national classification system end?',
		evidence: 'The Census Bureau first conducted decennial censuses of American Samoa and Guam in 1920, and of CNMI in 1970. For the U.S. Virgin Islands, a 1917 census preceded a territory-government census in 1930 and Census Bureau enumeration in 1940.',
		question: 'Liliuokalani’s portrait introduces Hawaiian sovereignty as a distinct political context, not a Census classification. Hawaii is not one of the four Island Areas enumerated above. The curves preserve the 2024 script’s visual links, not verified classifications or migration routes.',
		archiveLabel: 'CENSUS TIMELINES · ISLAND AREAS',
		archiveFragment: ['1920 · AMERICAN SAMOA / GUAM', '1970 · CNMI', '1917 / 1930 / 1940 · U.S. VIRGIN ISLANDS'],
		archiveAssetId: 'liliuokalani',
		sources: [{ label: 'U.S. Census Bureau · Counting the Island Areas', url: 'https://www.census.gov/programs-surveys/decennial-census/decade/2020/planning-management/count/island-areas.html' }],
	},
	chapter4: {
		number: '04',
		title: 'Undefined',
		line: 'What happens when identity exceeds the available categories?',
		evidence: 'In 2000, Hispanic/Spanish/Latino origin and race remained separate questionnaire items. For the first time, respondents could select more than one race.',
		question: 'The form changed; no questionnaire can exhaust lived identity. Historical “Other” and mixed labels remain distinct from the imagined branching beyond 2020. 2050* is speculative, never a verified Census year.',
		archiveLabel: 'QUESTIONNAIRE STRUCTURE · 2000',
		archiveFragment: ['07 · SPANISH / HISPANIC / LATINO ORIGIN', '08 · RACE · SELECT ONE OR MORE'],
		archiveAssetId: 'census2000',
		sources: [{ label: 'U.S. Census Bureau · 2000 questionnaires', url: 'https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.2000_Census.html' }],
	},
};

export const processCopy = {
	title: 'From projection to network',
	paragraphs: [
		'This 2026 web adaptation reuses the 2024 artwork’s Category–Year draw logic as a spatial, explorable composition. Source code inspection recovered 475 draw records and 161 unique script relationships; it did not verify those relationships against every Census schedule.',
		'The prior exhibition’s 48 White/Black lines remain a separate layer. Chapter 3 retains the 2024 script’s five island anchors and seven Island→Category links; repeated route-year curves are consolidated visually while raw route records remain available. Neither those links nor the straight Category–Year edges are independently verified Census claims. 2050* remains speculative.',
		'Chapter evidence pairs institutional classification with lived places, collective political action and named testimony. Ten image derivatives are registered; nine appear in the narrative, including the LOC Lange photograph and two selected NARA petition reproductions. Exact item/collection rights evidence is recorded separately; NARA/DocsTeach public-domain status applies only to that petition version, not UHM/Bishop scans. Ng Shee photo/map and Queen-letter scans remain visibly blocked pending item-level review. Named hearing arguments are typeset attributed excerpt/summary, not fabricated document images.',
		'Implementation was AI-assisted under the Creative Director’s artistic direction. Source-derived labels and mappings remain historically unverified; the visual treatment is pending human artistic review.',
	],
};

export const endingCopy = {
	title: 'The frame is not the whole.',
	line: 'The network remains open. Its categories remain partial.',
};

export const chapterOneEmphasis = {
	scriptPhase: 2,
	diffuseCategory: 'mixed-black',
	exhibitionCategory: 'black',
};