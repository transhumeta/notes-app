// Written for notes-app. The browser version doesn't sync through Joplin (it
// syncs with GitHub, see src/sync/), so this only provides what the UI reads:
// the sync step names and the helper that turns a sync report into lines for
// the sidebar. The GitHub sync puts its lines in the report as notesAppLines.
// The types are Joplin's.
import type RealSynchronizer from '../../stubs/lib/Synchronizer';
import type { ProgressReport } from '../../stubs/lib/Synchronizer';

export type { ProgressReport, SyncContext, SyncStartOptions } from '../../stubs/lib/Synchronizer';

class BrowserSynchronizer {
	public static verboseMode = false;
	public static partialSyncSteps = ['update_remote', 'delete_remote'];

	public static reportToLines(report: ProgressReport | null): string[] {
		const lines = report?.notesAppLines;
		return Array.isArray(lines) ? lines.map(String) : [];
	}

	public constructor() {
		throw new Error('Syncing with Joplin sync targets is not available in the browser version.');
	}
}

type Synchronizer = RealSynchronizer;
const Synchronizer = BrowserSynchronizer as unknown as typeof RealSynchronizer;
export default Synchronizer;
