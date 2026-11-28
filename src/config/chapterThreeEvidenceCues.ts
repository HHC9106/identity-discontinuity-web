interface TerritorialRedraw {
	island: string;
	category: string;
	delay: number;
	duration: number;
}

const hawaiian = { island: 'Hawaii', category: 'hawaiian', delay: 0, duration: 720 };

// These are pointers to the earlier artwork's island routes. None of the six
// documents supplies a matching category–year edge for its historical date.
export const chapterThreeEvidenceCues: Record<string, readonly TerritorialRedraw[]> = {
	'hawaii-federal-census-1900': [hawaiian],
	'island-census-scope': [
		{ island: 'American Samoa', category: 'samoan', delay: 0, duration: 620 },
		{ island: 'Guam', category: 'guamanian', delay: 100, duration: 620 },
		{ island: 'Guam', category: 'guamanian-or-chamorro', delay: 160, duration: 620 },
		{ island: 'Northern Mariana', category: 'guamanian-or-chamorro', delay: 240, duration: 620 },
	],
	'hawaiian-political-context': [hawaiian],
	'hawaiian-petition-1897': [{ ...hawaiian, duration: 780 }],
	'hawaiian-womens-petition-1897': [{ ...hawaiian, delay: 180, duration: 600 }],
	'hawaiian-letter-1898': [{ ...hawaiian, duration: 660 }],
};
