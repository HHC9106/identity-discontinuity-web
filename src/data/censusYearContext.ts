// A year-level reading of original Census material, not verification of a plotted edge.
export interface CensusYearContext {
	year: number;
	summary: string;
	sourceUrl: string;
}

const source = (year: number) =>
	`https://www.census.gov/programs-surveys/decennial-census/technical-documentation/questionnaires.${year}_Census.html`;

const entries: Record<number, string> = {
	1790: 'The first census separated free White people, other free people, and enslaved people in its counts. The federal government did not provide one uniform printed schedule.',
	1800: 'The census still separated free White people, other free people, and enslaved people, with age and sex details recorded differently across those groups.',
	1810: 'The schedule continued to distinguish free White people, other free people, and enslaved people. These were administrative and legal divisions, not self-described identities.',
	1820: 'The census introduced a separate count of free people of color while continuing to count enslaved people in distinct columns.',
	1830: 'Free people of color and enslaved people remained in separate parts of the schedule, each divided into age and sex groups.',
	1840: 'The schedule continued to organize free people of color and enslaved people in separate columns. The categories reflected the legal order of the time.',
	1850: 'Free inhabitants were listed by name and a color designation that included the historical term “Mulatto.” Enslaved people were recorded on a separate schedule.',
	1860: 'Federal instructions limited the enumeration of American Indians to those considered “taxed.” A Chinese race entry appeared on the California questionnaire.',
	1870: 'The schedule used “Chinese” as a national-origin label within its color or race categories, alongside White, Black, Mulatto, and Indian.',
	1880: 'The 1880 census retained the preceding decade’s color or race categories while recording birthplace in a separate part of the schedule.',
	1890: 'The schedule introduced “Quadroon” and “Octoroon,” historical ancestry-based labels. The census also attempted a broader enumeration of American Indians.',
	1900: 'The color or race question used “Black” and “Negro” terminology and listed Chinese, Japanese, and Indian separately. Birthplace remained a different question.',
	1910: '“Mulatto” returned as a color or race category, and “Other” appeared in the race count for the first time.',
	1920: 'The color or race instructions listed separate Asian-origin categories, including the historical label “Hindu.” Black and “Mulatto” were coded separately.',
	1930: 'The instructions added “Mexican” to color or race, combined Black and “Mulatto” under “Neg,” and used distinct codes for Chinese and Japanese.',
	1940: '“Mexican” was no longer a separate race code. Instructions generally directed enumerators to record Mexicans as White unless another specified classification applied.',
	1950: 'The form named “American Indian (Ind)” explicitly. Instructions distinguished that entry from people originating in India, whom they called “Asiatic Indians.”',
	1960: 'Self-response replaced enumerator reporting for many households. Some Alaska Native and Hawaiian categories appeared on questionnaires used in those states.',
	1970: 'A Spanish origin or descent question was asked of a five-percent sample, separately from race. The race question used “Indian (Amer.)” as an option.',
	1980: 'Race and Spanish/Hispanic origin remained separate questions. The form named “Asian Indian” separately from “Indian (Amer.),” while the origin question included “Mexican, Mexican-Amer., Chicano.”',
	1990: 'Respondents were asked to mark one race circle. Hispanic origin was asked in a separate question.',
	2000: 'The race question allowed respondents to choose one or more races for the first time in the decennial census; Hispanic origin was asked separately.',
	2010: 'The form again allowed one or more races and explained that Hispanic origins were not races for this census.',
	2020: 'The form asked race and Hispanic origin separately and invited detailed write-in origins under several race categories.',
};

export const censusYearContext: Record<number, CensusYearContext> = Object.fromEntries(
	Object.entries(entries).map(([year, summary]) => [Number(year), { year: Number(year), summary, sourceUrl: source(Number(year)) }]),
);
