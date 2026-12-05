// Modified for notes-app on 2026-11-30 from Joplin d3e0bc8ffd06: asks for the
// confirmation without waiting for it, as it is asynchronous in the browser
// version; the result is the same (false) either way.
import { _ } from '@joplin/lib/locale';
import Setting from '@joplin/lib/models/Setting';
import bridge from '../../../services/bridge';

const canManuallySortNotes = (notesParentType: string, noteSortOrder: string, selectedFolderInTrash: boolean) => {
	if (notesParentType !== 'Folder') return false;
	if (selectedFolderInTrash) return false;

	if (noteSortOrder !== 'order') {
		const confirmation = bridge().showConfirmMessageBox(_('To manually sort the notes, the sort order must be changed to "%s" in the menu "%s" > "%s"', _('Custom order'), _('View'), _('Sort notes by')), {
			buttons: [_('Do it now'), _('Cancel')],
		});
		// eslint-disable-next-line promise/prefer-await-to-then -- the caller needs an answer now; the setting changes once confirmed
		void Promise.resolve(confirmation).then(doIt => {
			if (doIt) Setting.setValue('notes.sortOrder.field', 'order');
		});
		return false;
	}
	return true;
};

export default canManuallySortNotes;
