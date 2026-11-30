import { evidenceAssociations, type EvidenceAssociation } from './evidenceAssociations';

export type ChapterTwoShot = 'race' | 'naming' | 'community' | 'absence' | 'sample' | 'origin';

export interface EvidenceFrame extends EvidenceAssociation {
	frameId: string;
	chapterTwoShot?: ChapterTwoShot;
	showImage: boolean;
	cameraComposition: 'year' | 'year-context' | 'year-comparison' | 'island-boundary' | 'category';
	cameraYearIds?: string[];
	textHeading?: string;
	textBody?: string;
	textCredit?: string;
	documentImages?: { file: string; alt: string; caption: string; sourceUrl: string; rights: string }[];
	additionalSources?: { label: string; url: string }[];
	textStatus?: string;
	perspective?: 'institutional' | 'lived' | 'collective' | 'testimony';
	narrativeBridge?: string;
	visualBlocked?: string;
}

export const mexican1930Context = {
	frameId: '1930-mexican-rule',
	heading: '1930 · Mexican classification instructions',
	caveat: 'Historical context only. The instructions do not verify this graph connection.',
};

export const evidenceFrames: Record<string, EvidenceFrame[]> = {
	chapter1: [
		{
			...evidenceAssociations.chapter1,
			frameId: '1930-enumerator-rules', showImage: false, cameraComposition: 'year',
			label: '1920–1930 / how the racial code changed',
			relatedCategoryIds: ['mixed-black'], relatedYearIds: ['year-1920', 'year-1930'], associationType: 'contextual',
			textHeading: 'From two codes to one',
			documentImages: [
				{
					file: 'census-1920-instructions-121.webp',
					alt: 'Cropped original paragraph distinguishing the B and Mu census codes by ancestry.',
					caption: '1920 Instructions to Enumerators · p. 28, §121',
					sourceUrl: 'https://www.census.gov/content/dam/Census/programs-surveys/decennial/technical-documentation/questionnaires/1920instructions.pdf#page=15',
					rights: 'U.S. Census Bureau federal work, public domain in the U.S.',
				},
				{
					file: 'census-1930-instructions-150-151.webp',
					alt: 'Cropped original paragraphs listing 1930 race codes and directing enumerators to combine the two Black ancestry classifications.',
					caption: '1930 Instructions to Enumerators · p. 26, §§150–151',
					sourceUrl: 'https://www.census.gov/content/dam/Census/programs-surveys/decennial/technical-documentation/questionnaires/1930instructions.pdf#page=19',
					rights: 'U.S. Census Bureau federal work, public domain in the U.S.',
				},
			],
			sourceUrl: 'https://www.census.gov/content/dam/Census/programs-surveys/decennial/technical-documentation/questionnaires/1930instructions.pdf',
			additionalSources: [{ label: '1920 enumerator instructions, §121', url: 'https://www.census.gov/content/dam/Census/programs-surveys/decennial/technical-documentation/questionnaires/1920instructions.pdf' }],
			textCredit: 'U.S. Census Bureau, 1920 instructions §121 and 1930 instructions §§150–151.',
			verifiedClaim: 'In 1920, enumerators distinguished “B” (Black) from “Mu” (the historical term “Mulatto”) under rules about ancestry. In 1930, they were told to combine the two under “Neg” and to use that code for people of mixed Black and White ancestry. The same 1930 race column assigned separate codes such as “Ch” and “Jp.”',
		},
		{ ...evidenceAssociations.chapter1, frameId: '1930-color', showImage: true, cameraComposition: 'year' },
		{
			...evidenceAssociations.chapter1,
			frameId: '1930-birthplace', showImage: true, cameraComposition: 'year',
			label: '1930 / birthplace beside race', detailLabel: 'Place of birth / person, father, mother',
			detailCrop: { left: 0.41, top: 0.132, width: 0.246, height: 0.145, aspect: 3.21 },
			verifiedClaim: 'The 1930 test schedule sets out separate fields for Color or Race and for where the person and their parents were born.',
			narrativeBridge: 'The next record asks what birthplace could establish under a different institution: could a man born in San Francisco return to his own country?',
		},
		{
			...evidenceAssociations.chapter1,
			frameId: 'wong-kim-ark-return', showImage: false, cameraComposition: 'year',
			perspective: 'lived', relatedYearIds: [], relatedCategoryIds: [], cameraYearIds: ['year-1930'], associationType: 'contextual',
			rightsStatus: 'public-domain-marked',
			sourceUrl: 'https://docsteach.org/document/departure-statement-wong-kim-ark-photo/',
			documentImages: [{
				file: 'wong-kim-ark-departure-1894-detail.webp',
				alt: 'Detail of Wong Kim Ark’s photograph over the typed 1894 departure declaration and official stamps.',
				caption: 'Departure Statement, detail · Nov. 5, 1894 · National Archives, RG 21, NAID 2641490',
				sourceUrl: 'https://docsteach.org/document/departure-statement-wong-kim-ark-photo/',
				rights: 'DocsTeach Public Domain Mark',
			}],
			label: 'Wong Kim Ark / departure and denied return',
			textHeading: '1894–1895 / Born in San Francisco',
			textCredit: 'National Archives, Departure Statement of Wong Kim Ark, November 5, 1894.',
			verifiedClaim: 'Wong Kim Ark documented his plan to visit China and return in 1894. When he arrived back in San Francisco in August 1895, immigration officials denied him entry, disputing his citizenship despite his birth there.',
			narrativeBridge: 'This immigration record is placed beside the form to ask how birthplace mattered across institutions. The selected line remains a reference to the 1930 form.',
		},
		{
			...evidenceAssociations.chapter1,
			frameId: 'wong-kim-ark-decision', showImage: false, cameraComposition: 'year',
			perspective: 'lived', relatedYearIds: [], relatedCategoryIds: [], cameraYearIds: ['year-1930'], associationType: 'contextual',
			rightsStatus: 'public-domain-marked',
			sourceUrl: 'https://www.loc.gov/item/usrep169649/',
			documentImages: [{
				file: 'wong-kim-ark-identification-1904.webp',
				alt: 'Identification portrait of Wong Kim Ark from a 1904 immigration affidavit.',
				caption: 'Identification photograph · 1904 · National Archives, RG 85, NAID 296479',
				sourceUrl: 'https://docsteach.org/document/id-photo-wong-kim-ark/',
				rights: 'DocsTeach Public Domain Mark',
			}],
			additionalSources: [{ label: '1904 identification photograph · National Archives, NAID 296479', url: 'https://docsteach.org/document/id-photo-wong-kim-ark/' }],
			label: 'Wong Kim Ark / citizenship and identification',
			textHeading: '1898 / The Supreme Court recognizes his citizenship',
			textCredit: 'United States v. Wong Kim Ark, 169 U.S. 649 (1898).',
			verifiedClaim: 'The Supreme Court held that Wong was a U.S. citizen by birth under the Fourteenth Amendment.',
			narrativeBridge: 'Six years later, an immigration affidavit filed before another departure from San Francisco carried this identification photograph. The decision and affidavit concern citizenship and identification. The 1930 form concerns enumeration.',
		},
	],
	chapter2: [
		{
			...evidenceAssociations.chapter2,
			frameId: '1930-mexican-rule', chapterTwoShot: 'race', showImage: false, cameraComposition: 'year',
			relatedYearIds: ['year-1930'], relatedCategoryIds: ['mexican'], relatedEdgeIds: [], associationType: 'directEvidence',
			label: '1930 / Mexican under Color or Race', textHeading: '1930 · Mexican appears as a race',
			sourceUrl: 'https://www.census.gov/content/dam/Census/programs-surveys/decennial/technical-documentation/questionnaires/1930instructions.pdf',
			documentImages: [{
				file: 'census-1930-instructions-154.webp',
				alt: 'Paragraph 154 of the 1930 enumerator instructions specifies when to use the race code Mex.',
				caption: '1930 Instructions to Enumerators · p. 26, §154',
				sourceUrl: 'https://www.census.gov/content/dam/Census/programs-surveys/decennial/technical-documentation/questionnaires/1930instructions.pdf#page=19',
				rights: 'U.S. Census Bureau federal work, public domain in the U.S.',
			}],
			textCredit: 'U.S. Census Bureau, 1930 instructions §§150 and 154.',
			verifiedClaim: 'Enumerators used the code “Mex” for people born in Mexico or whose parents were born there when they did not fall within the other classifications specified in the instructions. This was the only decennial Census to list Mexican as a distinct race category.',
		},
		{
			...evidenceAssociations.chapter2,
			frameId: '1930-indian-naming', chapterTwoShot: 'naming', showImage: false, cameraComposition: 'year',
			relatedYearIds: ['year-1930'], relatedCategoryIds: ['indian'], relatedEdgeIds: [], associationType: 'contextual',
			label: '1930 / Indian label and 1950 form', textHeading: 'The name Indian on the form',
			sourceUrl: 'https://www.archives.gov/files/research/census/1950/p1-fr.pdf',
		},
		{
			...evidenceAssociations.chapter2,
			frameId: '1940-mexican-absence', chapterTwoShot: 'absence', showImage: false, cameraComposition: 'year',
			relatedYearIds: ['year-1940'], relatedCategoryIds: [],
			label: '1940 / The race code is gone', textHeading: '1940 · The category disappears',
			sourceUrl: 'https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires/1940/1940-instructions.html',
			textCredit: 'U.S. Census Bureau, 1940 instructions for Column 10, §454.',
			documentImages: [{
				file: 'census-1940-instructions-453-454.webp',
				alt: '1940 enumerator instructions listing Color or Race codes in paragraph 453 and the rule for classifying Mexicans in paragraph 454.',
				caption: '1940 Instructions to Enumerators · p. 178, §§453–454',
				sourceUrl: 'https://www2.census.gov/library/publications/decennial/1940/population-volume-4/33973538v4p1ch2.pdf#page=8',
				rights: 'U.S. Census Bureau federal work, public domain in the U.S.',
			}],
			verifiedClaim: 'The 1940 Census dropped Mexican as a standalone race category. Enumerators were directed to record Mexicans as White unless they were determined to be American Indian or another race under the instructions. The category disappeared from this question; the people did not.',
			narrativeBridge: 'In 1970, Mexican appeared on a separate question about origin or descent.',
		},
		{ ...evidenceAssociations.chapter2, archivalItemId: 'census1970Origin', frameId: '1970-origin-field', chapterTwoShot: 'sample', showImage: true, cameraComposition: 'year', relatedYearIds: ['year-1970'], associationType: 'directEvidence', label: '1970 / Origin or descent · 5% population sample', detailLabel: 'Question 13b / origin or descent', detailCrop: { left: 0.15, top: 0.248, width: 0.35, height: 0.062, aspect: 5.04 }, verifiedClaim: 'Question 13b asked a five-percent sample of the population about Spanish origin or descent. Mexican returned here as an origin response. Race was a separate question.', sourceUrl: 'https://www2.census.gov/library/publications/decennial/1970/pc-2-1c/42043782v2p1a1cch6.pdf#page=10' },
		{ ...evidenceAssociations.chapter2, archivalItemId: 'census1980', frameId: '1980-origin-field', chapterTwoShot: 'origin', showImage: true, cameraComposition: 'year-comparison', cameraYearIds: ['year-1970', 'year-1980'], relatedYearIds: ['year-1980'], associationType: 'directEvidence', sourceUrl: 'https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.1980_Census.html', label: '1980 / Spanish-Hispanic origin · all respondents', detailLabel: 'Question 7 / Spanish-Hispanic origin or descent', detailCrop: { left: 0.04, top: 0.6, width: 0.269, height: 0.075, aspect: 5.63 }, verifiedClaim: 'Question 7 asked everyone about Spanish/Hispanic origin or descent. “Mexican, Mexican-Amer., Chicano” was an origin response. Question 4 asked about race separately.' },
	],
	chapter3: [
		{
			...evidenceAssociations.chapter3, frameId: 'hawaii-federal-census-1900', showImage: false,
			cameraComposition: 'year-context', relatedYearIds: ['year-1900'], relatedCategoryIds: [],
			label: 'Hawaiʻi / federal enumeration', textHeading: '1900 / The frame moves',
			sourceUrl: 'https://www2.census.gov/library/publications/decennial/1900/volume-1/volume-1-p2.pdf',
			textCredit: 'Twelfth Census of the United States, 1900, Population, Part I.',
			verifiedClaim: 'The 1900 Census was the first count of Hawaiʻi under U.S. supervision. The Hawaiian government had already conducted censuses, including in 1896. Federal enumeration changed whose government did the counting.',
			narrativeBridge: 'Hawaiʻi was not yet a state in 1900. Its census history differs from those of the Island Areas, which were enumerated on different timelines.',
			additionalSources: [{ label: 'U.S. Census Bureau · Hawaiʻi statehood and census geography', url: 'https://www.census.gov/geographies/reference-files/2010/geo/state-local-geo-guides-2010/hawaii.html' }],
		},
		{ ...evidenceAssociations.chapter3, frameId: 'hawaiian-petition-1897', showImage: false, cameraComposition: 'island-boundary', rightsStatus: 'text-only-image-uncleared', sourceUrl: 'https://libweb.hawaii.edu/digicoll/annexation/petition.php', label: 'Hui Aloha Aina / petition against annexation', textHeading: '1897 / political resistance', textCredit: 'Hui Aloha Aina petition collection, University of Hawaii at Manoa Library; digital copy courtesy Bishop Museum Archives. NARA identifies 21,269 signatures.', textStatus: 'Scanned petition withheld: reproduction and cultural-rights clearance remain unresolved. The external collection is available for examination.', verifiedClaim: 'The Hui Aloha Aina petition against annexation records Native Hawaiian political opposition in 1897. UHM identifies the petition collection and credits the Bishop Museum Archives copy; NARA describes 21,269 Native Hawaiian signatures. This is political context at the Hawaiian source-art location, not a direct Census edge or a claim that the petition caused a category-year mapping.' },
		{ ...evidenceAssociations.chapter3, frameId: 'hawaiian-political-context', showImage: true, cameraComposition: 'island-boundary' },
		{ ...evidenceAssociations.chapter3, frameId: 'hawaiian-letter-1898', showImage: false, cameraComposition: 'island-boundary', rightsStatus: 'text-only-image-uncleared', sourceUrl: 'https://www.archives.gov/education/lessons/hawaii-petition', label: 'Liliʻuokalani / protest to the House', textHeading: 'December 19, 1898', textCredit: 'NARA, Letter from Liliuokalani to the U.S. House of Representatives protesting U.S. assertion of ownership of Hawaii.', textStatus: 'Attributed institutional description; historical letter scan not embedded pending item-level reproduction review.', verifiedClaim: 'NARA identifies a December 19, 1898 letter from Liliuokalani to the House of Representatives protesting U.S. assertion of ownership of Hawaii. Read beside the petition, this documents distinct forms of political opposition; it does not establish an individual Census response or any graph edge.' },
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
	archivalItemId: 'langeMexicanQuarter', frameId: 'lange-community-1936', chapterTwoShot: 'community',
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
evidenceFrames.chapter2.splice(2, 0, communityFrame);

for (const frames of Object.values(evidenceFrames)) {
	for (const frame of frames) frame.perspective ??= 'institutional';
}
const scopeIndex = evidenceFrames.chapter3.findIndex(({ frameId }) => frameId === 'island-census-scope');
const scopeFrame = evidenceFrames.chapter3.splice(scopeIndex, 1)[0];
evidenceFrames.chapter3.splice(1, 0, scopeFrame);
const portraitIndex = evidenceFrames.chapter3.findIndex(({ frameId }) => frameId === 'hawaiian-political-context');
const portraitFrame = evidenceFrames.chapter3.splice(portraitIndex, 1)[0];
evidenceFrames.chapter3.splice(2, 0, portraitFrame);
const protestLetter = evidenceFrames.chapter3.find(({ frameId }) => frameId === 'hawaiian-letter-1898')!;
protestLetter.textStatus = 'Attributed summary of the letter.';
protestLetter.verifiedClaim = 'Congress approved annexation by joint resolution in July 1898. On December 19, Liliʻuokalani wrote to the U.S. House of Representatives protesting the United States’ claim to the Hawaiian Crown Lands.';
protestLetter.sourceUrl = 'https://www.archives.gov/legislative/features/hawaii/queen.html';
protestLetter.additionalSources = [{ label: 'National Archives · 1898 Joint Resolution', url: 'https://www.archives.gov/milestone-documents/joint-resolution-for-annexing-the-hawaiian-islands' }];
for (const frame of evidenceFrames.chapter3.slice(2)) {
	frame.perspective = 'collective';
	frame.narrativeBridge = 'Enumeration describes the reach of an administrative frame. The petition, named sovereign and protest letter bring political agency and resistance into that account. Their contextual association with Hawaiian is not a Census response, a causal claim, or verification of the source-art curve.';
}
const ryan = evidenceFrames.chapter4.find(({ frameId }) => frameId === 'ryan-graham-1997')!;
ryan.perspective = 'testimony';
ryan.narrativeBridge = 'The 1990 instructions require one racial circle. Graham\'s self-description exposes the cost of choosing: the institution\'s reporting unit and the speaker\'s identity do not coincide. His perspective is testimony, not a universal account of multiracial people or an official policy conclusion.';
export const mcdougallContext: EvidenceFrame = {
	...ryan, frameId: 'mcdougall-civil-rights-1997', label: 'Harold McDougall / civil-rights data',
	textHeading: 'What the count protects', textBody: undefined,
	textCredit: 'Harold McDougall, NAACP Washington Bureau, oral testimony, May 22, 1997; House hearing Serial 105-57, GPO 1998. Attributed paraphrase, not a facsimile.',
	textStatus: 'Documentary typesetting of an attributed summary; not an image reproduction or a blanket public-domain claim for privately authored testimony.',
	verifiedClaim: 'In the same hearing, McDougall distinguishes self-definition from the Census\'s use as a record for responding to discrimination. He argues that racial data help civil-rights organizations protect people and urges caution about changes that might affect those data. This is the witness\'s argument, not an independently established prediction.',
	narrativeBridge: 'Read alongside Graham, this testimony keeps two concerns in dialogue: recognition of a named person and preservation of evidence needed to contest discrimination. The 2000 form follows as a documented change, not proof that the debate was resolved.',
};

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
	detailLabel: 'Women’s Hawaiian Patriotic League / selected signature sheet, no. 138',
	detailCrop: { left: 0, top: 0, width: 1, height: 1, aspect: 1527 / 2500 },
	verifiedClaim: 'The English text on this selected page identifies the Women\'s Hawaiian Patriotic League and states opposition to annexation. The rows preserve handwritten names and ages. The document supplies evidence of organized political action beyond administrative classification, not evidence of signatories\' Census responses.',
});
