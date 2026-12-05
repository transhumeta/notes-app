// Written for notes-app: once the app is installed on Android, it appears in
// the share sheet (share_target in manifest.webmanifest at the top of the
// repository). Sharing opens the app with ?share_title=, ?share_text= and
// ?share_url=, and each share becomes a new note in the current notebook,
// opened in the editor.
import { Dispatch } from 'redux';
import Folder from '@joplin/lib/models/Folder';
import Note from '@joplin/lib/models/Note';
import Setting from '@joplin/lib/models/Setting';
import { _ } from '@joplin/lib/locale';

export interface SharedContent {
	title: string;
	body: string;
}

export const sharedContentFromUrl = (search: string): SharedContent | null => {
	const params = new URLSearchParams(search);
	const value = (name: string) => (params.get(name) ?? '').trim();
	const title = value('share_title');
	const text = value('share_text');
	const url = value('share_url');
	if (!title && !text && !url) return null;
	// Many apps put the link in the text as well.
	const body = [text, url && !text.includes(url) ? url : ''].filter(Boolean).join('\n\n');
	return { title: title || Note.defaultTitleFromBody(body) || _('Shared'), body };
};

const targetFolderId = async () => {
	const activeId = Setting.value('activeFolderId');
	if (activeId && await Folder.load(activeId)) return activeId as string;
	const folder = await Folder.defaultFolder() ?? await Folder.save({ title: _('Notes') });
	return folder.id;
};

// Returns true if the page was opened by a share (and the note was added).
export default async function addSharedNote(dispatch: Dispatch) {
	const shared = sharedContentFromUrl(window.location.search);
	if (!shared) return false;
	const folderId = await targetFolderId();
	const note = await Note.save({ title: shared.title, body: shared.body, parent_id: folderId });
	dispatch({ type: 'FOLDER_AND_NOTE_SELECT', folderId, noteId: note.id });
	// Without the query, reloading doesn't add the note again. On phones,
	// #note opens the editor column (platform/app/phoneLayout.tsx).
	history.replaceState(null, '', `${window.location.pathname}#note`);
	return true;
}
