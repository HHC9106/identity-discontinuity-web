import { evidenceAssociations, type EvidenceAssociation } from './evidenceAssociations';

export interface EvidenceFrame extends EvidenceAssociation {
	frameId: string;
	showImage: boolean;
	cameraComposition: 'year' | 'year-context' | 'year-comparison' | 'island-boundary' | 'category';
	cameraYearIds?: string[];
	textHeading?: string;
	textBody?: string;
	textCredit?: string;
	textStatus?: string;
	perspective?: 'institutional' | 'lived' | 'collective' | 'testimony';
	narrativeBridge?: string;
	visualBlocked?: string;
}

export const evidenceFrames: Record<string, EvidenceFrame[]> = {
	chapter1: [
		{ ...evidenceAssociations.chapter1, frameId: '1930-color', showImage: true, cameraComposition: 'year' },
		{ ...evidenceAssociations.chapter1, frameId: '1930-enumerator-rules', showImage: false, cameraComposition: 'year-context', sourceUrl: 'https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.1930_Census.html', label: '1930 / enumerator classification instructions', textHeading: 'Administrative precision / absorption', textCredit: 'U.S. Census Bureau, 1930 questionnaire history; attributed summary.', verifiedClaim: 'In 1930 enumerators were instructed to stop using Mulatto and to record people of White and Black lineage as Black. The Color or Race field also used Mex, Ch, Jp, Fil, Hin and Kor codes. These are situated administrative rules, not universal descriptions of identity across all years.' },
		{ ...evidenceAssociations.chapter1, frameId: '1930-birthplace', showImage: true, cameraComposition: 'year-context', label: '1930 / birthplace beside race', detailLabel: 'Place of birth / person, father, mother', detailCrop: { left: 0.41, top: 0.132, width: 0.246, height: 0.145, aspect: 3.21 }, verifiedClaim: 'The same 1930 test schedule asks separately for the birthplace of the person, father and mother beside Color or Race. The juxtaposition documents administrative fields, not an equivalence between birthplace and a racial identity.' },
		{ ...evidenceAssociations.chapter1, frameId: 'ng-shee-identity-record', showImage: false, cameraComposition: 'category', relatedYearIds: [], relatedCategoryIds: ['chinese'], associationType: 'contextual', rightsStatus: 'text-only-image-uncleared', sourceUrl: 'https://www.archives.gov/boston/featured-documents/immigration-visa.html', label: 'Ng Shee / immigration identity record', textHeading: 'Ng Shee, 1931', textCredit: 'NARA Boston, RG 85, case 2500/9086; visa application and village map described in the institutional record.', textStatus: 'Visa and hand-drawn village-map images not embedded: item-level reproduction review remains unresolved.', verifiedClaim: 'NARA describes Ng Shee applying in 1931 to join her husband in Waltham, Massachusetts. Her file contains a visa application, petition, a village map drawn with an interpreter, and interrogation records used to authenticate her identity. The Chinese network location is editorial immigration context, not proof of her Census classification; 1931 is not assigned to a Census year node.' },
	],
	chapter2: [
		{ ...evidenceAssociations.chapter1, frameId: '1930-mexican-rule', showImage: false, cameraComposition: 'year', label: '1930 / Mexican as an administrative race label', sourceUrl: 'https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.1930_Census.html', textHeading: '1930 / Mex', textCredit: 'U.S. Census Bureau, 1930 questionnaire history; attributed summary.', verifiedClaim: 'The Census Bureau identifies 1930 as the first and only census listing Mexican as a race. Enumerators were instructed to use it for people born in Mexico or with parents born in Mexico who did not fall into another racial category. This is a classification rule, not a statement that origin, Indigenous affiliation and race are interchangeable.' },
		{ ...evidenceAssociations.chapter2, archivalItemId: 'census1970Origin', frameId: '1970-origin-field', showImage: true, cameraComposition: 'year', relatedYearIds: ['year-1970'], associationType: 'directEvidence', label: '1970 / origin or descent / 5% sample', detailLabel: 'Question 13b / origin or descent', detailCrop: { left: 0.15, top: 0.248, width: 0.35, height: 0.062, aspect: 5.04 }, verifiedClaim: 'Question 13b on printed Page 6 asks origin or descent, with Mexican, Puerto Rican, Cuban, Central or South American, Other Spanish, and None of these choices. Census history states this separate question went to a 5% sample; it is not the Color or Race question.' },
		{ ...evidenceAssociations.chapter2, archivalItemId: 'census1980', frameId: '1980-origin-field', showImage: true, cameraComposition: 'year-comparison', cameraYearIds: ['year-1970', 'year-1980'], relatedYearIds: ['year-1980'], associationType: 'directEvidence', sourceUrl: 'https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.1980_Census.html', label: '1980 / Spanish-Hispanic origin / all respondents', detailLabel: 'Question 7 / Spanish-Hispanic origin or descent', detailCrop: { left: 0.04, top: 0.6, width: 0.269, height: 0.075, aspect: 5.63 }, verifiedClaim: 'This is the distinct 1980 questionnaire page, not the 1970 scan. Question 7 asks Spanish/Hispanic origin or descent separately from race question 4. The Census Bureau states that this origin question entered the 100-percent questions in 1980, compared with the 1970 5% sample.' },
	],
	chapter3: [
		{ ...evidenceAssociations.chapter3, frameId: 'hawaiian-petition-1897', showImage: false, cameraComposition: 'island-boundary', rightsStatus: 'text-only-image-uncleared', sourceUrl: 'https://libweb.hawaii.edu/digicoll/annexation/petition.php', label: 'Hui Aloha Aina / petition against annexation', textHeading: '1897 / political resistance', textCredit: 'Hui Aloha Aina petition collection, University of Hawaii at Manoa Library; digital copy courtesy Bishop Museum Archives. NARA identifies 21,269 signatures.', textStatus: 'Scanned petition withheld: reproduction and cultural-rights clearance remain unresolved. The external collection is available for examination.', verifiedClaim: 'The Hui Aloha Aina petition against annexation records Native Hawaiian political opposition in 1897. UHM identifies the petition collection and credits the Bishop Museum Archives copy; NARA describes 21,269 Native Hawaiian signatures. This is political context at the Hawaiian source-art location, not a direct Census edge or a claim that the petition caused a category-year mapping.' },
		{ ...evidenceAssociations.chapter3, frameId: 'hawaiian-political-context', showImage: true, cameraComposition: 'island-boundary' },
		{ ...evidenceAssociations.chapter3, frameId: 'hawaiian-letter-1898', showImage: false, cameraComposition: 'island-boundary', rightsStatus: 'text-only-image-uncleared', sourceUrl: 'https://www.archives.gov/education/lessons/hawaii-petition', label: 'Liliuokalani / protest to the House', textHeading: 'December 19, 1898', textCredit: 'NARA, Letter from Liliuokalani to the U.S. House of Representatives protesting U.S. assertion of ownership of Hawaii.', textStatus: 'Attributed institutional description; historical letter scan not embedded pending item-level reproduction review.', verifiedClaim: 'NARA identifies a December 19, 1898 letter from Liliuokalani to the House of Representatives protesting U.S. assertion of ownership of Hawaii. Read beside the petition, this documents distinct forms of political opposition; it does not establish an individual Census response or any graph edge.' },
		{ ...evidenceAssociations.chapter3, frameId: 'island-census-scope', showImage: false, cameraComposition: 'island-boundary', relatedCategoryIds: ['samoan', 'guamanian-or-chamorro', 'hawaiian'], rightsStatus: 'federal-work-assessment', sourceUrl: 'https://www.census.gov/programs-surveys/decennial-census/decade/2020/planning-management/count/island-areas.html', label: 'Island Areas / distinct enumeration histories', textHeading: 'One frame / different histories', textCredit: 'U.S. Census Bureau, Counting the Island Areas; attributed summary.', verifiedClaim: 'The Census Bureau reports its first decennial censuses of American Samoa and Guam in 1920 and CNMI in 1970. For the U.S. Virgin Islands it describes a 1917 census, a territory-government census in 1930, and Bureau enumeration in 1940. Hawaii is not one of these four Island Areas. The highlighted source-art categories provide geographic context, not verification of their Category-Year edges.' },
	],
	chapter4: [
		{ ...evidenceAssociations.chapter4, archivalItemId: 'census1990', frameId: '1990-race-instructions', showImage: true, cameraComposition: 'year', relatedYearIds: ['year-1990'], sourceUrl: 'https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.1990_Census.html', label: '1990 / respondent instructions', detailLabel: 'Question 4 / race guidance / official facsimile E-2', detailCrop: { left: 0.52, top: 0.33, width: 0.41, height: 0.222, aspect: 1.427 }, verifiedClaim: 'The 1990 respondent instructions say to fill one circle for the race each person considers himself or herself to be. The official facsimile also reproduces separate Hispanic-origin guidance for question 7. It is not an individual completed return. Compare this wording with the explicit one-or-more-races instruction on the 2000 form.' },
		{ ...evidenceAssociations.chapter4, frameId: 'ryan-graham-1997', showImage: false, cameraComposition: 'year-comparison', relatedYearIds: ['year-2000'], cameraYearIds: ['year-1990', 'year-2000'], associationType: 'contextual', rightsStatus: 'short-attributed-excerpt', sourceUrl: 'https://www.govinfo.gov/content/pkg/CHRG-105hhrg45174/html/CHRG-105hhrg45174.htm', label: 'Ryan Graham / May 22, 1997 hearing', textHeading: 'Who names the person?', textBody: 'It is not how you see me; it is how I see myself that is important.', textCredit: 'Ryan Graham, Project RACE, oral testimony, May 22, 1997; House hearing Serial 105-57, GPO 1998. Locate the oral statement beginning My name is Ryan Graham in the linked text.', textStatus: 'Short verbatim excerpt checked against the official hearing text; quotation does not imply endorsement or a Census response.', verifiedClaim: 'Ryan Graham made this statement during the 1997 hearings on Federal Measures of Race and Ethnicity and the Implications for the 2000 Census. The location at 2000 denotes the hearing topic, not a Census year for the testimony or an invented multiracial edge.' },
		{ ...evidenceAssociations.chapter4, frameId: '2000-multiple-races', showImage: true, cameraComposition: 'year-context' },
	],
};

const communityFrame: EvidenceFrame = {
	...evidenceAssociations.chapter2,
	archivalItemId: 'langeMexicanQuarter', frameId: 'lange-community-1936',
	showImage: true, perspective: 'lived', cameraComposition: 'category',
	relatedYearIds: [], relatedCategoryIds: ['mexican'], relatedEdgeIds: [],
	associationType: 'contextual', rightsStatus: 'no-known-restrictions',
	sourceUrl: 'https://www.loc.gov/item/2017759630/',
	label: 'Los Angeles / a place beyond the label',
	detailLabel: 'Dorothea Lange / February 1936 / full photograph',
	detailCrop: { left: 0, top: 0, width: 1, height: 1, aspect: 1024 / 816 },
	verifiedClaim: 'Lange\'s caption names a Mexican quarter one quarter mile from Los Angeles City Hall, describes the area as condemned for the new Union Railroad station, and records average rent of eight dollars. These are the photographer\'s caption-card observations, not independently inferred from the image. The child is not named in this record. No resident\'s Census response or self-identification is established.',
	narrativeBridge: 'The 1930 rule makes Mexican an administrative racial label. This 1936 photograph instead records a specific housing environment facing demolition: a classification does not contain a community\'s material life. The Mexican node is an editorial reading location, not a verified person-to-category edge; 1936 is not assigned to a Census year.',
};
evidenceFrames.chapter2.splice(1, 0, communityFrame);

for (const frames of Object.values(evidenceFrames)) {
	for (const frame of frames) frame.perspective ??= 'institutional';
}
const ngShee = evidenceFrames.chapter1.find(({ frameId }) => frameId === 'ng-shee-identity-record')!;
ngShee.perspective = 'lived';
ngShee.visualBlocked = 'Ng Shee visa / photograph / village-map reproductions: item-level photo and hand-drawn-map rights unresolved. No generic portrait substituted.';
ngShee.narrativeBridge = 'The form separates racial codes and birthplace. Ng Shee\'s immigration file shows another apparatus of identity authentication: family reunification, interrogation and her own village drawing. It adds a named life and situated knowledge, without treating an immigration record as her Census response.';

const scopeIndex = evidenceFrames.chapter3.findIndex(({ frameId }) => frameId === 'island-census-scope');
const scopeFrame = evidenceFrames.chapter3.splice(scopeIndex, 1)[0];
evidenceFrames.chapter3.unshift(scopeFrame);
for (const frame of evidenceFrames.chapter3.slice(1)) {
	frame.perspective = 'collective';
	frame.narrativeBridge = 'Enumeration describes the reach of an administrative frame. The petition, named sovereign and protest letter bring political agency and resistance into that account. Their contextual association with Hawaiian is not a Census response, a causal claim, or verification of the source-art curve.';
	if (!frame.showImage) frame.visualBlocked = 'Original petition or letter scan remains blocked pending item-level reproduction review; this attributed text is not a completed archival image.';
}
const ryan = evidenceFrames.chapter4.find(({ frameId }) => frameId === 'ryan-graham-1997')!;
ryan.perspective = 'testimony';
ryan.narrativeBridge = 'The 1990 instructions require one racial circle. Graham\'s self-description exposes the cost of choosing: the institution\'s reporting unit and the speaker\'s identity do not coincide. His perspective is testimony, not a universal account of multiracial people or an official policy conclusion.';
evidenceFrames.chapter4.splice(2, 0, {
	...ryan, frameId: 'mcdougall-civil-rights-1997', label: 'Harold McDougall / civil-rights data',
	textHeading: 'What the count protects', textBody: undefined,
	textCredit: 'Harold McDougall, NAACP Washington Bureau, oral testimony, May 22, 1997; House hearing Serial 105-57, GPO 1998. Attributed paraphrase, not a facsimile.',
	textStatus: 'Documentary typesetting of an attributed summary; not an image reproduction or a blanket public-domain claim for privately authored testimony.',
	verifiedClaim: 'In the same hearing, McDougall distinguishes self-definition from the Census\'s use as a record for responding to discrimination. He argues that racial data help civil-rights organizations protect people and urges caution about changes that might affect those data. This is the witness\'s argument, not an independently established prediction.',
	narrativeBridge: 'Read alongside Graham, this testimony keeps two concerns in dialogue: recognition of a named person and preservation of evidence needed to contest discrimination. The 2000 form follows as a documented change, not proof that the debate was resolved.',
});

const petition = evidenceFrames.chapter3.find(({ frameId }) => frameId === 'hawaiian-petition-1897')!;
petition.archivalItemId = 'petitionNara';
petition.showImage = true;
petition.rightsStatus = 'public-domain-marked';
petition.sourceUrl = 'https://www.docsteach.org/documents/document/petition-against-annexation-hawaii';
petition.detailLabel = 'Bilingual petition / selected NARA page / full image';
petition.detailCrop = { left: 0, top: 0, width: 1, height: 1, aspect: 1506 / 2500 };
petition.visualBlocked = undefined;
petition.verifiedClaim = 'This NARA reproduction shows a bilingual petition opposing annexation addressed to President McKinley and the Senate, with handwritten names and ages. DocsTeach identifies it as one of two pages from the larger 1897 petition. Its public-domain mark and NARA Use Unrestricted apply to this reproduction, not to UHM/Bishop Museum copies. Names are not assigned to Census categories.';
const petitionIndex = evidenceFrames.chapter3.indexOf(petition);
evidenceFrames.chapter3.splice(petitionIndex + 1, 0, {
	...petition, archivalItemId: 'petitionNaraWomen', frameId: 'hawaiian-womens-petition-1897',
	label: 'Women\'s Hawaiian Patriotic League / collective opposition',
	detailLabel: 'Selected NARA page 2 / bilingual petition and names',
	detailCrop: { left: 0, top: 0, width: 1, height: 1, aspect: 1527 / 2500 },
	verifiedClaim: 'The English text on this selected page identifies the Women\'s Hawaiian Patriotic League and states opposition to annexation. The rows preserve handwritten names and ages. The document supplies evidence of organized political action beyond administrative classification, not evidence of signatories\' Census responses.',
});