// Written for notes-app. Joplin's export and print helpers write files to
// disk or open the system print dialog through Electron. The browser version
// can't yet, so each of them reports that instead.
import type RealInteropServiceHelper from '../../stubs/app-desktop/InteropServiceHelper';
import { showNotice } from '../app/dialogs';

const unavailable = (what: string) => async (..._args: unknown[]) => {
	showNotice(`${what} is not available in the browser version yet.`);
};

class BrowserInteropServiceHelper {
	public static exportNoteToPdf = unavailable('Exporting to PDF');
	public static printNote = unavailable('Printing');
	public static export = unavailable('Exporting');

	public static async defaultFilename(_noteId: string, fileExtension: string) {
		return `note.${fileExtension}`;
	}

	public static async confirmLockedNoteExport(): Promise<'cancel' | 'export' | 'skipLocked'> {
		return 'export';
	}
}

type InteropServiceHelper = RealInteropServiceHelper;
const InteropServiceHelper = BrowserInteropServiceHelper as unknown as typeof RealInteropServiceHelper;
export default InteropServiceHelper;
