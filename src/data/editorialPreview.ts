// Artist-reviewed display copy. Evidence metadata, quotations, rights, and frame order stay with their source records.
export const evidenceReading: Record<string, string> = {
	"1930-enumerator-rules": "In 1920, Black and “Mulatto” were recorded separately. By 1930, both were recorded as “Neg.” Meanwhile, Chinese and Japanese remained two distinct categories.",
	"1930-color": "This test schedule was used to assess prospective Census enumerators in 1930. Under “Color or Race,” they were asked to record racial identities according to a prescribed set of categories.",
	"1930-birthplace": "The same schedule asks where a person and their parents were born. Birthplace and race were recorded separately, even when some racial categories were named after places of origin.",
	"wong-kim-ark-return": "Wong Kim Ark was born in San Francisco. Before traveling to China in 1894, he filed a statement documenting his intention to return. When he came back in 1895, immigration officials denied him entry, claiming that he was not a U.S. citizen despite his birthplace.",
	"wong-kim-ark-decision": "In 1898, the Supreme Court affirmed Wong Kim Ark’s U.S. citizenship by birth. His identification photograph appears again in a 1904 immigration affidavit. What does it mean to be born in a country and still have to establish that you belong to it?",
	"1930-mexican-rule": "In 1930, “Mexican” appeared as a separate racial category in the U.S. Census. The instructions tied the classification to birthplace and parentage, subject to other specified racial classifications. This was the only decennial Census to include Mexican as a separate race.",
	"lange-community-1936": "In 1936, Dorothea Lange photographed a neighborhood near Los Angeles City Hall that she described as the Mexican quarter. The neighborhood was to be demolished to make way for the new Union Railroad station.",
	"1940-mexican-absence": "In 1940, Mexican was no longer a separate racial category. Enumerators were instructed to classify Mexicans as White unless another specified racial classification applied. The category disappeared; the people did not.",
	"1970-origin-field": "In 1970, Mexican appeared again, this time as a response to a question about origin or descent. The question was asked of a five-percent sample of the population, separately from the question on race.",
	"1980-origin-field": "In 1980, the Spanish/Hispanic origin question became part of the Census form for everyone. “Mexican, Mexican-Amer., Chicano” appeared as a single response option. Race continued to be asked separately.",
	"hawaii-federal-census-1900": "Hawaiʻi had conducted its own censuses, including one in 1896. Following its annexation by the United States in 1898, the islands were included in the U.S. Census for the first time in 1900, nearly six decades before Hawaiʻi became a state.",
	"island-census-scope": "American Samoa and Guam were first included in the decennial census in 1920, followed by the Northern Mariana Islands in 1970. The U.S. Virgin Islands were counted in a special federal census in 1917, followed by a territorial census in 1930 and a Census Bureau count in 1940.",
	"hawaiian-political-context": "Liliʻuokalani was the last sovereign of the Hawaiian Kingdom. Her government was overthrown in 1893, five years before the United States annexed Hawaiʻi.",
	"hawaiian-petition-1897": "In 1897, more than 21,000 Native Hawaiians signed a petition opposing annexation by the United States. Written in Hawaiian and English, the petition recorded their opposition by name.",
	"hawaiian-womens-petition-1897": "Members of the Women’s Hawaiian Patriotic League also organized against annexation. Their names appear beneath a statement opposing the transfer of Hawaiian sovereignty to the United States.",
	"hawaiian-letter-1898": "After annexation in 1898, Liliʻuokalani wrote to the U.S. House of Representatives, protesting the United States’ claim to the Hawaiian Crown Lands. She disputed the taking of those lands and sought their return.",
	"ryan-graham-1997": "In 1997, Ryan Graham testified at a congressional hearing on how the federal government measured race and ethnicity.",
	"1990-race-instructions": "In 1990, respondents were asked to fill in one circle to indicate their race. Hispanic origin was asked as a separate question.",
	"2000-multiple-races": "In 2000, respondents could select more than one race for the first time in the decennial Census. Hispanic origin remained a separate question.",
	"mcdougall-civil-rights-1997": "At the same hearing in 1997, Harold McDougall raised concerns about how changes to racial categories could affect the data used to document discrimination and enforce civil rights."
};

export const installationIntroduction = [
	"Identity Discontinuity began with our curiosity about the disconnect between how we identify ourselves and the identities institutions assign to us.",
	"Originally developed by dot fill/na as a data installation, the work traces 230 years of racial categorization in the U.S. Census through physical threads and projected animation. The installation made these discontinuities tangible, while leaving room to examine the histories and political choices behind the categories.",
	"In 2026, I returned to the work as an interactive visual essay, bringing archival photographs, census documents, and historical narratives into the original visualization."
];

export const networkReading = "The lines are adapted from the original installation and projected animation. They trace changes in the racial categories used by the U.S. Census over time, rather than the identities of individuals or the movement of populations. Some archival records document classification rules; others show the political and social conditions in which those rules existed. The network retains interpretations from the original artwork. Its historical category-to-year mappings have not all been independently verified. Future branches are speculative.";


export const indianNamingContext = {
	heading: 'The name “Indian”',
	body: 'In 1930, the race column listed “Indian” and “Hindu” separately. For people recorded as Indian, enumerators used the columns normally reserved for parents’ birthplaces to record degree of Indian ancestry and tribal affiliation. By 1950, the form specified “American Indian,” while its instructions called people originating in India “Asiatic Indians.” The wording changed to distinguish people the earlier label could confuse.',
	mapping: 'The graph follows the earlier artwork, which labels the category “Indian” through 1950 and “American Indian” from 1960. The 1950 form already says “American Indian (Ind).”',
	form: 'https://www.archives.gov/files/research/census/1950/p1-fr.pdf',
	sources: [
		{ label: '1930 Instructions to Enumerators, §§150–154', url: 'https://www2.census.gov/prod2/decennial/documents/1930InstructionstoEnumerators.pdf#page=19' },
		{ label: '1950 Instructions to Enumerators, §§114, 117, 120', url: 'https://www.census.gov/content/dam/Census/programs-surveys/decennial/technical-documentation/questionnaires/1950instructions.pdf' },
		{ label: '1980 coding table, Appendix 12C, Figure 1', url: 'https://www2.census.gov/library/publications/1980/decennial/1980-procedural-history/chapter-12.pdf' },
	],
};
