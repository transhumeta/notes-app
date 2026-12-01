// Written for notes-app. Joplin's import/export service, without any formats:
// the browser version can't read or write files on disk, so the import and
// export menus are empty.
import type RealInteropService from '../../../../stubs/lib/services/interop/InteropService';

class BrowserInteropService {
	private static instance_: BrowserInteropService | null = null;

	public static instance() {
		if (!this.instance_) this.instance_ = new BrowserInteropService();
		return this.instance_;
	}

	public modules() { return [] as unknown[]; }
	public findModuleByFormat() { return null as unknown; }

	public async import(): Promise<never> {
		throw new Error('Importing is not available in the browser version.');
	}

	public async export(): Promise<never> {
		throw new Error('Exporting is not available in the browser version.');
	}
}

type InteropService = RealInteropService;
const InteropService = BrowserInteropService as unknown as typeof RealInteropService;
export default InteropService;
