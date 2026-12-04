// Written for notes-app. Joplin opens notes in an external text editor and
// watches the file for changes. A web page can't, so this does nothing.
import type RealExternalEditWatcher from '../../../stubs/lib/services/ExternalEditWatcher';

class BrowserExternalEditWatcher {
	private static instance_: BrowserExternalEditWatcher | null = null;

	public static instance() {
		if (!this.instance_) this.instance_ = new BrowserExternalEditWatcher();
		return this.instance_;
	}

	public on(_eventName: string, _callback: (...args: unknown[])=> void) {}
	public off(_eventName: string, _callback: (...args: unknown[])=> void) {}
	public async stopWatching(_noteId: string) {}
	public async stopWatchingAll() {}
	public async updateNoteFile(_note: unknown) {}
	public noteIsWatched(_note: unknown) { return false; }
	public async openAndWatch(_note: unknown): Promise<never> {
		throw new Error('Editing in an external editor is not available in the browser version.');
	}
}

type ExternalEditWatcher = RealExternalEditWatcher;
const ExternalEditWatcher = BrowserExternalEditWatcher as unknown as typeof RealExternalEditWatcher;
export default ExternalEditWatcher;
