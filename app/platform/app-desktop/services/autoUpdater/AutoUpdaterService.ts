// Written for notes-app. Event names from Joplin's AutoUpdaterService (same
// values). Nothing sends them in the browser version, which has no updater.
export enum AutoUpdaterEvents {
	CheckingForUpdate = 'checking-for-update',
	UpdateAvailable = 'update-available',
	UpdateNotAvailable = 'update-not-available',
	Error = 'error',
	DownloadProgress = 'download-progress',
	UpdateDownloaded = 'update-downloaded',
}
