// Written for notes-app. Joplin's translation index, English only: Joplin's
// strings are written in English, so English needs no dictionary (Joplin's
// en_GB.json has no entries that differ from the source). Other languages can
// be added by copying Joplin's packages/lib/locales/<code>.json and listing it here.
const plural = n => (n !== 1 ? 1 : 0);

module.exports = {
	locales: {
		en_GB: {},
		en_US: {},
	},
	stats: {
		en_GB: { percentDone: 100, pluralForms: plural },
		en_US: { percentDone: 100, pluralForms: plural },
	},
};
