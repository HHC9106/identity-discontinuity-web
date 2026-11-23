import type { archiveAssets } from './archiveAssets';
import type { Chapter } from '../config/narrative';

export interface EvidenceAssociation {
	archivalItemId: keyof typeof archiveAssets;
	relatedYearIds: string[];
	relatedCategoryIds: string[];
	relatedEdgeIds: string[];
	associationType: 'directEvidence' | 'contextual' | 'editorial';
	sourceUrl: string;
	yearSourceUrls?: Record<string, string>;
	verifiedClaim: string;
	rightsStatus: 'federal-work-assessment' | 'no-known-restrictions' | 'public-domain-marked' | 'text-only-image-uncleared' | 'short-attributed-excerpt';
	label: string;
	detailLabel: string;
	detailPosition: string;
	detailScale: number;
	detailCrop: { left: number; top: number; width: number; height: number; aspect: number };
	locateDelay: number;
	examineDelay: number;
	recedeDelay: number;
}

export const evidenceAssociations: Record<Exclude<Chapter, 'opening'>, EvidenceAssociation> = {
	chapter1: {
		archivalItemId: 'census1930',
		relatedYearIds: ['year-1930'], relatedCategoryIds: [], relatedEdgeIds: [],
		associationType: 'directEvidence',
		sourceUrl: 'https://www.census.gov/content/dam/Census/programs-surveys/decennial/technical-documentation/questionnaires/1930_questionnaire.pdf',
		verifiedClaim: 'The 1930 enumerator applicant test schedule contains a Color or Race column beside birthplace columns. It documents the administrative question structure, not any individual response or every line shown at 1930.',
		rightsStatus: 'federal-work-assessment',
		label: '1930 / Color or Race', detailLabel: 'Color or Race / birthplace columns',
		detailPosition: '48% 14%', detailScale: 2.4,
		detailCrop: { left: 0.265, top: 0.132, width: 0.38, height: 0.145, aspect: 4.96 },
		locateDelay: 4900, examineDelay: 5900, recedeDelay: 9400,
	},
	chapter2: {
		archivalItemId: 'census1970',
		relatedYearIds: ['year-1970', 'year-1980'], relatedCategoryIds: [], relatedEdgeIds: [],
		associationType: 'contextual',
		sourceUrl: 'https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.1970_Census.html',
		yearSourceUrls: {
			'year-1970': 'https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.1970_Census.html',
			'year-1980': 'https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.1980_Census.html',
		},
		verifiedClaim: 'The pictured 1970 page shows Color or Race, not the origin question. The linked Census histories document a separate Spanish-origin question for a 5% sample in 1970 and all respondents in 1980. No origin field reproduction is claimed here.',
		rightsStatus: 'federal-work-assessment',
		label: '1970 / 1980 question histories', detailLabel: '1970 Color or Race / origin field not pictured',
		detailPosition: '20% 20%', detailScale: 1.8,
		detailCrop: { left: 0.522, top: 0.062, width: 0.163, height: 0.216, aspect: 1.1 },
		locateDelay: 2900, examineDelay: 3900, recedeDelay: 7900,
	},
	chapter3: {
		archivalItemId: 'liliuokalani',
		relatedYearIds: [], relatedCategoryIds: ['hawaiian'], relatedEdgeIds: [],
		associationType: 'contextual',
		sourceUrl: 'https://www.loc.gov/item/2017658685/',
		verifiedClaim: 'The Library of Congress identifies this portrait as Liliuokalani, the last sovereign of the Hawaiian kingdom. It supplies Hawaiian political context only: it does not verify an Island-Category mapping, Census category, migration route, or the four Island Areas histories.',
		rightsStatus: 'no-known-restrictions',
		label: 'Hawaiian sovereignty / context', detailLabel: 'LOC portrait / political context, not Census evidence',
		detailPosition: '50% 34%', detailScale: 1,
		detailCrop: { left: 0, top: 0, width: 1, height: 1, aspect: 0.787 },
		locateDelay: 4300, examineDelay: 5300, recedeDelay: 8800,
	},
	chapter4: {
		archivalItemId: 'census2000',
		relatedYearIds: ['year-2000'], relatedCategoryIds: [], relatedEdgeIds: [],
		associationType: 'directEvidence',
		sourceUrl: 'https://www.census.gov/data-tools/demo/race/images/2000.jpg',
		verifiedClaim: 'The 2000 questionnaire image separates origin (question 7) from race (question 8), which says to mark one or more races. This is evidence of questionnaire wording, not verification of mixed-label graph edges. 2050* remains imagined and has no documentary association.',
		rightsStatus: 'federal-work-assessment',
		label: '2000 / one or more races', detailLabel: 'Question 8 / mark one or more races',
		detailPosition: '50% 74%', detailScale: 1.4,
		detailCrop: { left: 0.012, top: 0.332, width: 0.978, height: 0.656, aspect: 1.333 },
		locateDelay: 2400, examineDelay: 3300, recedeDelay: 7300,
	},
};

export const evidenceDurations = { chapter1: 10600, chapter2: 9200, chapter3: 10000, chapter4: 8500 };