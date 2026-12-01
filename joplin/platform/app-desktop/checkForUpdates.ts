// Written for notes-app. Joplin desktop checks GitHub for new app versions.
// A web page is always the version it was served as, so there is nothing to check.
export async function isReleaseVersion(_version: string): Promise<boolean | null> {
	return true;
}

export default async function checkForUpdates(_inBackground: boolean, _parentWindow: unknown, _options: unknown) {}
