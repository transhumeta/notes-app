// Shim for @joplin/utils/html, written for notes-app. Only htmlentities is
// needed (by the editor's tests).

const entities: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
	'\'': '&apos;',
};

export const htmlentities = (text: string) => {
	return `${text}`.replace(/[&<>"']/g, c => entities[c]);
};
