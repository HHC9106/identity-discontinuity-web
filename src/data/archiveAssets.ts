export interface ArchiveAsset {
	id: string;
	title: string;
	date: string;
	institution: string;
	imageUrl: string;
	sourceUrl: string;
	credit: string;
	rightsBasis: string;
	alt: string;
	openingClass: string;
	openingCaption: string;
}

const archivePath = `${import.meta.env.BASE_URL}archives/`;

const petitionRights = 'NARA catalog NAID 595390: Use Unrestricted. DocsTeach item: Public Domain, Free of Known Copyright Restrictions (Public Domain Mark 1.0). This applies to these two National Archives reproductions only, not to copies held by other institutions. Signers’ names are not linked to any Census category.';
const petitionCredit = 'Petition Against the Annexation of Hawaii, 1897; Petitions and Memorials referred to the Committee on Foreign Relations, 55th Congress; Records of the U.S. Senate, RG 46; National Archives, NAID 595390. Reproduction from DocsTeach.';

export const archiveAssets = {
	petitionNara: {
		id: 'petitionNara', title: 'Petition Against the Annexation of Hawaii, selected page 1', date: '1897', institution: 'National Archives, Records of the U.S. Senate, RG 46',
		imageUrl: `${archivePath}nara-petition-1897-page1.webp`, sourceUrl: 'https://www.docsteach.org/documents/document/petition-against-annexation-hawaii',
		credit: `${petitionCredit} Displayed page 1 of 2.`, rightsBasis: petitionRights,
		alt: 'Original bilingual Hawaiian and English Petition Against Annexation with handwritten names, ages and signatures in two columns.',
		openingClass: 'montage-petition', openingCaption: '1897 / PETITION / NARA 595390',
	},
	petitionNaraWomen: {
		id: 'petitionNaraWomen', title: 'Women’s Hawaiian Patriotic League, Petition Against Annexation', date: '1897', institution: 'National Archives, Records of the U.S. Senate, RG 46',
		imageUrl: `${archivePath}nara-petition-1897-page2.webp`, sourceUrl: 'https://docsteach.org/document/petition-against-annexation-hawaii/',
		credit: 'Women’s Hawaiian Patriotic League, Petition Against Annexation, 1897. Selected signature sheet, handwritten no. 138. National Archives, Records of the U.S. Senate, RG 46, NAID 595390. Digital reproduction via DocsTeach.', rightsBasis: petitionRights,
		alt: 'Bilingual petition page whose English text names the Women\'s Hawaiian Patriotic League, above handwritten names and ages.',
		openingClass: 'montage-petition', openingCaption: '1897 / WOMEN\'S PETITION / NARA 595390',
	},
	langeMexicanQuarter: {
		id: 'langeMexicanQuarter',
		title: 'Mexican quarter of Los Angeles', date: '1936 Feb.', institution: 'Library of Congress, FSA/OWI Collection',
		imageUrl: `${archivePath}loc-lange-mexican-quarter-1936.webp`,
		sourceUrl: 'https://www.loc.gov/item/2017759630/',
		credit: 'Dorothea Lange, photographer. Library of Congress, Prints & Photographs Division, FSA/OWI Collection, LC-DIG-fsa-8b27075 (digital file from original negative); LCCN 2017759630.',
		rightsBasis: 'Library of Congress rights advisory: No known restrictions. The FSA/OWI collection statement permits publication and distribution. The title comes from the original caption card. The photograph is shown in full, with the negative border. No Census classification is assigned to anyone pictured.',
		alt: 'Dorothea Lange photograph of a Los Angeles housing alley: wooden homes, patched windows and an unidentified child beside a doorway; original negative border retained.',
		openingClass: 'montage-lange', openingCaption: '1936 / LOS ANGELES / DOROTHEA LANGE, LOC',
	},
	census1970Origin: {
		id: 'census1970Origin', title: '1970 Census questionnaire, printed Page 6, question 13b', date: '1970', institution: 'U.S. Census Bureau',
		imageUrl: `${archivePath}census-1970-origin-field.webp`, sourceUrl: 'https://www.census.gov/content/dam/Census/programs-surveys/decennial/technical-documentation/questionnaires/1970_questionnaire.pdf',
		credit: 'U.S. Census Bureau, 1970 questionnaire, PDF page 2 (printed Page 6).',
		rightsBasis: 'Official Census Bureau questionnaire; a U.S. Government work, not protected by U.S. copyright (17 U.S.C. §§101, 105). Blank form, not a completed response.',
		alt: '1970 questionnaire question 13b: origin or descent, Mexican, Puerto Rican, Cuban, Central or South American, Other Spanish, or None of these.',
		openingClass: 'montage-1970', openingCaption: '1970 / ORIGIN OR DESCENT / CENSUS BUREAU',
	},
	census1980: {
		id: 'census1980', title: '1980 Census questionnaire, printed Page 2, question 7', date: '1980', institution: 'U.S. Census Bureau',
		imageUrl: `${archivePath}census-1980-questionnaire.webp`, sourceUrl: 'https://www.census.gov/content/dam/Census/programs-surveys/decennial/technical-documentation/questionnaires/1980_short_questionnaire.pdf',
		credit: 'U.S. Census Bureau, 1980 questionnaire, PDF page 1 (printed Page 2).',
		rightsBasis: 'Official Census Bureau questionnaire; a U.S. Government work, not protected by U.S. copyright (17 U.S.C. §§101, 105). Blank form, not a completed response.',
		alt: '1980 Census page with separate race question 4 and Spanish/Hispanic origin or descent question 7.',
		openingClass: 'montage-1980', openingCaption: '1980 / SPANISH-HISPANIC ORIGIN / CENSUS BUREAU',
	},
	census1990: {
		id: 'census1990', title: '1990 Census respondent instructions, facsimile appendix E-2', date: '1990; facsimile appendix', institution: 'U.S. Census Bureau',
		imageUrl: `${archivePath}census-1990-instructions.webp`, sourceUrl: 'https://www.census.gov/content/dam/Census/programs-surveys/decennial/technical-documentation/questionnaires/1990_questionnaire.pdf',
		credit: 'U.S. Census Bureau, Facsimiles of Respondent Instructions and Questionnaire Pages, E-2, PDF page 2.',
		rightsBasis: 'Official Census Bureau publication; a U.S. Government work, not protected by U.S. copyright (17 U.S.C. §§101, 105).',
		alt: 'Official facsimile of 1990 Census population instructions, including question 4 race guidance and question 7 Hispanic origin guidance.',
		openingClass: 'montage-1990', openingCaption: '1990 / RESPONDENT INSTRUCTIONS / CENSUS BUREAU',
	},
	census1930: {
		id: 'census1930',
		title: '1930 Population Schedule: enumerator applicant test schedule',
		date: '1930',
		institution: 'U.S. Census Bureau',
		imageUrl: `${archivePath}census-1930-population-schedule.webp`,
		sourceUrl: 'https://www.census.gov/content/dam/Census/programs-surveys/decennial/technical-documentation/questionnaires/1930_questionnaire.pdf',
		credit: 'U.S. Census Bureau, 1930 Population Schedule.',
		rightsBasis: 'The Census Bureau publishes this official federal questionnaire. The form is a U.S. Government work prepared in official duties and is not protected by U.S. copyright (17 U.S.C. §§101, 105). The page shown is a blank schedule.',
		alt: 'A blank 1930 population schedule marked as a test for applicants for appointment as census enumerator, with a color or race column.',
		openingClass: 'montage-1930',
		openingCaption: '1930 · POPULATION SCHEDULE · U.S. CENSUS BUREAU',
	},
	census1970: {
		id: 'census1970',
		title: '1970 Census questionnaire: printed page 2, Color or Race',
		date: '1970',
		institution: 'U.S. Census Bureau',
		imageUrl: `${archivePath}census-1970-origin-race-questionnaire.webp`,
		sourceUrl: 'https://www.census.gov/content/dam/Census/programs-surveys/decennial/technical-documentation/questionnaires/1970_questionnaire.pdf',
		credit: 'U.S. Census Bureau, 1970 Census questionnaire.',
		rightsBasis: 'The Census Bureau publishes this official federal questionnaire. The form is a U.S. Government work prepared in official duties and is not protected by U.S. copyright (17 U.S.C. §§101, 105).',
		alt: 'Printed page 2 of the 1970 Census questionnaire, showing Color or Race options. The separate origin question is not shown on this page.',
		openingClass: 'montage-1970',
		openingCaption: '1970 · COLOR OR RACE · U.S. CENSUS BUREAU',
	},
	liliuokalani: {
		id: 'liliuokalani',
		title: 'Liliuokalani, the last sovereign of the Kalakaua dynasty that ruled the Hawaiian kingdom',
		date: 'ca. 1891',
		institution: 'Library of Congress, Prints & Photographs Division',
		imageUrl: `${archivePath}loc-liliuokalani-portrait.webp`,
		sourceUrl: 'https://www.loc.gov/item/2017658685/',
		credit: 'Library of Congress, Prints & Photographs Division, LC-DIG-ppmsca-53150 (digital file from original).',
		rightsBasis: 'The item record states “No known restrictions on publication.” The portrait is shown as political context, not as a Census record.',
		alt: 'An 1890s studio portrait of Liliuokalani seated in formal dress, with handwritten notes on the photographic print.',
		openingClass: 'montage-liliuokalani',
		openingCaption: 'CA. 1891 · LILIUOKALANI · LIBRARY OF CONGRESS',
	},
	census2000: {
		id: 'census2000',
		title: '2000 Census questionnaire: Spanish/Hispanic/Latino origin and race questions',
		date: '2000',
		institution: 'U.S. Census Bureau',
		imageUrl: `${archivePath}census-2000-origin-race-questions.webp`,
		sourceUrl: 'https://www.census.gov/data-tools/demo/race/images/2000.jpg',
		credit: 'U.S. Census Bureau, 2000 Census questionnaire image.',
		rightsBasis: 'The Census Bureau publishes this official federal questionnaire image. The underlying questionnaire is a U.S. Government work prepared in official duties and is not protected by U.S. copyright (17 U.S.C. §§101, 105).',
		alt: 'A 2000 Census form detail with separate Spanish/Hispanic/Latino origin and race questions; the race item says to mark one or more races.',
		openingClass: 'montage-2000',
		openingCaption: '2000 · ORIGIN + RACE · U.S. CENSUS BUREAU',
	},
} satisfies Record<string, ArchiveAsset>;

export const openingArchiveAssets = [
	archiveAssets.census1930,
	archiveAssets.census1970Origin,
	archiveAssets.liliuokalani,
	archiveAssets.census2000,
];
