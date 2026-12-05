// Written for notes-app: the GitHub backup dialogs and their commands.
// showGitHubBackup is the GitHub button next to Synchronise;
// showGitHubHistory is the clock button above the note.
import * as React from 'react';
import { Store } from 'redux';
import CommandService from '@joplin/lib/services/CommandService';
import { _ } from '@joplin/lib/locale';
import { AppState } from '../../../packages/app-desktop/app.reducer';
import { registerAppDialog } from '../../../packages/app-desktop/gui/WindowCommandsAndDialogs/utils/appDialogs';
import BackupDialog, { backupDialogName } from './BackupDialog';
import HistoryDialog, { historyDialogName } from './HistoryDialog';
import { syncController } from '..';

export default function registerBackupUi(store: Store<AppState>) {
	registerAppDialog(backupDialogName, {
		render: (props, _customProps) => React.createElement(BackupDialog, { key: props.key, themeId: props.themeId, dispatch: props.dispatch }),
	});
	registerAppDialog(historyDialogName, {
		render: (props, customProps: { noteId: string }) => React.createElement(HistoryDialog, { key: props.key, themeId: props.themeId, dispatch: props.dispatch, noteId: customProps.noteId }),
	});

	const commands = CommandService.instance();
	commands.registerDeclaration({
		name: 'showGitHubBackup',
		label: () => _('Back up & sync with GitHub'),
		iconName: 'fab fa-github',
	});
	commands.registerRuntime('showGitHubBackup', {
		execute: async () => syncController()?.openBackup(),
	});
	commands.registerDeclaration({
		name: 'showGitHubHistory',
		label: () => _('Version history'),
		iconName: 'fas fa-history',
	});
	commands.registerRuntime('showGitHubHistory', {
		execute: async (_context, noteId?: string) => {
			const id = noteId ?? store.getState().selectedNoteIds[0];
			if (id) syncController()?.openHistory(id);
		},
		enabledCondition: 'oneNoteSelected',
	});
}
