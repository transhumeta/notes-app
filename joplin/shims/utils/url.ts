// Shim for @joplin/utils/url, written for notes-app. Only hasProtocol is needed.

// True if `url` starts with "<protocol>://" for any of the given protocols
// (case-insensitive).
export const hasProtocol = (url: string, protocol: string | string[]) => {
	if (!url) return false;

	const protocols = typeof protocol === 'string' ? [protocol] : protocol;
	const lowerUrl = url.toLowerCase();
	return protocols.some(p => lowerUrl.startsWith(`${p.toLowerCase()}://`));
};
