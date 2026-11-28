interface TerritorialEvidenceCue {
	anchor?: string;
	category?: string;
	year?: string;
}

const hawaii = { anchor: 'Hawaii' };
const hawaiian = { category: 'hawaiian' };

// Editorial pointers to places already in the network. The documents do not establish new edges.
export const chapterThreeEvidenceCues: Record<string, readonly TerritorialEvidenceCue[]> = {
	'hawaii-federal-census-1900': [{ year: 'year-1900' }],
	'island-census-scope': [{ anchor: 'American Samoa' }, { anchor: 'Guam' }, { anchor: 'Northern Mariana' }],
	'hawaiian-political-context': [hawaii],
	'hawaiian-petition-1897': [hawaii, hawaiian],
	'hawaiian-womens-petition-1897': [hawaiian, hawaii],
	'hawaiian-letter-1898': [hawaii],
};
