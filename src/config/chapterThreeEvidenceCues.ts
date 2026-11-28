interface TerritorialRoute {
	island: string;
	category: string;
}

const hawaiian = { island: 'Hawaii', category: 'hawaiian' };

// These are pointers to the earlier artwork's island routes. None of the six
// documents supplies a matching category–year edge for its historical date.
export const chapterThreeEvidenceRoutes: Record<string, readonly TerritorialRoute[]> = {
	'hawaii-federal-census-1900': [hawaiian],
	'island-census-scope': [
		{ island: 'American Samoa', category: 'samoan' },
		{ island: 'Guam', category: 'guamanian' },
		{ island: 'Guam', category: 'guamanian-or-chamorro' },
		{ island: 'Northern Mariana', category: 'guamanian-or-chamorro' },
	],
	'hawaiian-political-context': [hawaiian],
	'hawaiian-petition-1897': [hawaiian],
	'hawaiian-womens-petition-1897': [hawaiian],
	'hawaiian-letter-1898': [hawaiian],
};
