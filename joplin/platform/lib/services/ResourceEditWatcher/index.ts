// Written for notes-app. Joplin opens attachments in other apps and watches
// them for changes. A web page can't, so opening reports that.
import type RealResourceEditWatcher from '../../../../stubs/lib/services/ResourceEditWatcher/index';

class BrowserResourceEditWatcher {
	private static instance_: BrowserResourceEditWatcher | null = null;

	public static instance() {
		if (!this.instance_) this.instance_ = new BrowserResourceEditWatcher();
		return this.instance_;
	}

	public initialize() {}
	public async openAndWatch(_resourceId: string): Promise<never> {
		throw new Error('Opening attachments in another app is not available in the browser version.');
	}

	public async openAsReadOnly(_resourceId: string): Promise<never> {
		throw new Error('Opening attachments in another app is not available in the browser version.');
	}

	public async stopWatchingAll() {}
}

type ResourceEditWatcher = RealResourceEditWatcher;
const ResourceEditWatcher = BrowserResourceEditWatcher as unknown as typeof RealResourceEditWatcher;
export default ResourceEditWatcher;
