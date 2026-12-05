// Shim for @joplin/lib/models/utils/resourceUtils, written for notes-app.
// Joplin links attachments ("resources") as ":/" followed by a 32-character id.

export const isResourceUrl = (url: string) => {
	return !!url && url.length === 34 && url[0] === ':' && url[1] === '/';
};

export const resourceUrlToId = (url: string) => {
	if (!isResourceUrl(url)) throw new Error(`Not a valid resource URL: ${url}`);
	return url.substring(2);
};
