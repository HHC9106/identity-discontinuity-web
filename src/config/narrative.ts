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
	currentHalo: 0.82,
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
	territorialDraw: 1600,
	territorialArcStartDelay: 1700,
	territorialArcStagger: 920,
	territorialCategoryLineReveal: 700,
	speculativeDraw: 1800,
};

export const chapterTwoMotion = {
	yearStepMs: 130,
	lineLeadMs: 380,
	lineGrowthEndMs: 4250,
	flickerSettleMs: 6550,
	cameraMs: 1350,
	categoryApproachMs: 850,
	categoryHoldMs: 500,
	raceSettleMs: 420,
	communityContextMs: 750,
	absenceDecayMs: 1050,
	absenceHoldMs: 1900,
};

export const chapterQuestionHoldMs = 2750;
export const chapterFourWideHoldMs = 1450; // Includes the 240 ms emphasis transfer.

export const chapterTiming = {
	chapter1: { enter: 8800, movementSettled: 5350 },
	chapter2: { enter: 7400, movementSettled: chapterTwoMotion.flickerSettleMs },
	chapter3: { enter: 7800 },
	chapter4: { enter: 4000, movementSettled: 1250 },
} satisfies Record<Exclude<Chapter, 'opening'>, { enter: number; movementSettled?: number }>;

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
		line: 'Why are Asian categories based on places of origin, while Black categories are based on ancestry?',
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
		line: 'Why do invisible borders determine identity? Is it possible to disentangle culture and heritage from ethnicity and race?',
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
		line: 'Why does the U.S. Census count people beyond its states?',
		evidence: 'The Census Bureau first conducted decennial censuses of American Samoa and Guam in 1920, and of CNMI in 1970. For the U.S. Virgin Islands, a 1917 census preceded a territory-government census in 1930 and Census Bureau enumeration in 1940.',
		question: 'Liliʻuokalani’s portrait introduces Hawaiian sovereignty as a distinct political context, not a Census classification. Hawaii is not one of the four Island Areas enumerated above. The curves connect geographic and category labels in this diagram.',
		archiveLabel: 'CENSUS TIMELINES · ISLAND AREAS',
		archiveFragment: ['1920 · AMERICAN SAMOA / GUAM', '1970 · CNMI', '1917 / 1930 / 1940 · U.S. VIRGIN ISLANDS'],
		archiveAssetId: 'liliuokalani',
		sources: [{ label: 'U.S. Census Bureau · Counting the Island Areas', url: 'https://www.census.gov/programs-surveys/decennial-census/decade/2020/planning-management/count/island-areas.html' }],
	},
	chapter4: {
		number: '04',
		title: 'Undefined',
		line: 'What is identity when it is defined by a box built of absence?',
		evidence: 'In 2000, Hispanic/Spanish/Latino origin and race remained separate questionnaire items. For the first time, respondents could select more than one race.',
		question: 'The form changed; no questionnaire can exhaust lived identity. Historical “Other” and mixed labels remain distinct from the imagined branching beyond 2020. The future branches are speculative.',
		archiveLabel: 'QUESTIONNAIRE STRUCTURE · 2000',
		archiveFragment: ['07 · SPANISH / HISPANIC / LATINO ORIGIN', '08 · RACE · SELECT ONE OR MORE'],
		archiveAssetId: 'census2000',
		sources: [{ label: 'U.S. Census Bureau · 2000 questionnaires', url: 'https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.2000_Census.html' }],
	},
};

// Imagined 2050 lines start once the ending camera has settled and draw a few at a time (fewer lines moving at once
// keeps Chrome and Safari from dropping frames).
export const endingMotion = { futureStartMs: 1200, branchStaggerMs: 200, branchDrawMs: 1200, fadeStartMs: 8150, fadeMs: 1400 };
// Phones (compact landscape and portrait): the camera settles first, strokes draw shorter and further apart, and
// the ending holds its fully drawn network instead of the full-screen fade (iPhone Safari crashed during the fade).
export const mobileEndingMotion = { futureStartMs: 1200, branchStaggerMs: 90, branchDrawMs: 650, holdAfterDrawMs: 500, branchCount: 24 };
export const closingLine = 'The census can count us. Who gets to name us?';

export const processCopy = {
	title: 'From projection to network',
	paragraphs: [
		'This 2026 web adaptation makes the Category–Year diagram explorable. Its 475 draw records consolidate into 161 distinct visual relationships. The chapter documents support the specific historical claims described alongside them.',
		'The adjusted White/Black layer contains 48 lines. Chapter 3 uses five island anchors and seven Island–Category links; repeated route-year curves are consolidated visually. Branches beyond 2020 are imagined.',
		'Chapter evidence pairs Census forms and instructions with a neighborhood photograph, immigration records, political documents and congressional testimony. Image credits and reproduction information accompany the evidence. The two petition reproductions come from the National Archives via DocsTeach.',
	],
};

export const chapterOneEmphasis = {
	archiveEdgeId: 'edge-chinese-year-1930',
	archiveCameraMs: 2500,
	archiveCategoryApproachMs: 760,
	archiveCategoryHoldMs: 900,
	archiveSettleMs: 1050,
	archiveContextOpacity: 0.13,
	archiveRedCoreOpacity: 0.64,
	archiveRedHaloOpacity: 0.84,
	// Mixed Black lines: thick, no glow. Adjusted Black lines keep the original thin width.
	redCoreWidth: 4.7,
	blackCoreWidth: 1.08,
	yearStepMs: 165,
	lineLeadMs: 450,
	scriptPhase: 2,
	diffuseCategory: 'mixed-black',
	exhibitionCategory: 'black',
};
