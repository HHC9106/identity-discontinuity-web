import { evidenceAssociations, type EvidenceAssociation } from './evidenceAssociations';

export interface EvidenceFrame extends EvidenceAssociation {
	frameId: string;
	showImage: boolean;
	cameraComposition: 'year' | 'year-context' | 'year-comparison' | 'island-boundary';
	cameraYearIds?: string[];
}

export const evidenceFrames: Record<string, EvidenceFrame[]> = {
	chapter1: [
		{ ...evidenceAssociations.chapter1, frameId: '1930-color', showImage: true, cameraComposition: 'year' },
		{ ...evidenceAssociations.chapter1, frameId: '1930-birthplace', showImage: true, cameraComposition: 'year-context', label: '1930 / birthplace beside race', detailLabel: 'Place of birth / person, father, mother', detailCrop: { left: 0.41, top: 0.132, width: 0.246, height: 0.145, aspect: 3.21 }, verifiedClaim: 'The same 1930 test schedule asks separately for the birthplace of the person, father and mother beside Color or Race. The juxtaposition documents administrative fields, not an equivalence between birthplace and a racial identity.' },
	],
	chapter2: [
		{ ...evidenceAssociations.chapter2, frameId: '1970-race-page', showImage: true, cameraComposition: 'year', relatedYearIds: ['year-1970'], label: '1970 / separate administrative questions', verifiedClaim: 'This original 1970 page shows Color or Race. The Census Bureau history separately reports a Spanish-origin/descent question sent to a 5% sample. That origin field is not pictured here; race and origin must not be read as the same question.' },
		{ ...evidenceAssociations.chapter2, frameId: '1980-origin-history', showImage: false, cameraComposition: 'year-comparison', cameraYearIds: ['year-1970', 'year-1980'], relatedYearIds: ['year-1980'], sourceUrl: 'https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.1980_Census.html', label: '1980 / origin question for all respondents', detailLabel: 'Census Bureau historical account / not a reproduced 1980 form', verifiedClaim: 'The Census Bureau historical account states that the Spanish/Hispanic origin question was asked of all respondents in 1980, compared with a 5% sample in 1970. This frame is an attributed historical summary, not an original 1980 questionnaire image.' },
	],
	chapter3: [
		{ ...evidenceAssociations.chapter3, frameId: 'hawaiian-political-context', showImage: true, cameraComposition: 'island-boundary' },
	],
	chapter4: [
		{ ...evidenceAssociations.chapter4, frameId: '2000-multiple-races', showImage: true, cameraComposition: 'year-context' },
	],
};