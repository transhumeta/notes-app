// Shim for @joplin/lib/string-utils-common, written for notes-app.
// Only pregQuote is needed by the editor.

// Escapes characters that have a special meaning in regular expressions, the
// same set Joplin escapes. `delimiter` is an extra character to escape.
export const pregQuote = (str: string, delimiter = '') => {
	const special = `.\\+*?[^]$(){}=!<>|:-${delimiter}`;
	let out = '';
	for (const c of `${str}`) {
		out += special.includes(c) ? `\\${c}` : c;
	}
	return out;
};
