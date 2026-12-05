// Written for notes-app: the earlier versions of a note, from the repository's
// history on GitHub (every save on any device is a commit). Choose a version
// to read it; "Restore this version" puts it back as a new edit, so the
// version it replaces stays in the history too. Opened with the clock button
// above the note.
import * as React from 'react';
import { useCallback, useEffect, useState } from 'react';
import { Dispatch } from 'redux';
import { _ } from '@joplin/lib/locale';
import Dialog from '@joplin/lib/components/Dialog';
import Note from '@joplin/lib/models/Note';
import shim, { ToastType } from '@joplin/lib/shim';
import DialogTitle from '../../../packages/app-desktop/gui/DialogTitle';
import Button, { ButtonLevel } from '../../../packages/app-desktop/gui/Button/Button';
import { CommitInfo, gitHubConfig, GitHubConfig, NotesDB } from '../classicEngine';
import { describeError } from '../connection';
import { listVersions, versionContent } from '../history';
import { recordIdOfNote, restoreNoteContent } from '../bridge';
import { parseNote } from '../noteFormat';
import { syncController } from '..';

export const historyDialogName = 'gitHubHistory';

const formatWhen = (iso: string) => new Date(iso).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

interface Props {
	themeId: number;
	dispatch: Dispatch;
	noteId: string;
}

interface Selected {
	sha: string;
	date: string;
	content: string | null;
}

const HistoryDialog: React.FC<Props> = props => {
	const [status, setStatus] = useState(_('Loading versions…'));
	const [versions, setVersions] = useState<CommitInfo[]>([]);
	const [selected, setSelected] = useState<Selected | null>(null);
	const [context, setContext] = useState<{ config: GitHubConfig; recordId: string } | null>(null);
	const [current, setCurrent] = useState<string | null>(null);

	const close = useCallback(() => props.dispatch({ type: 'DIALOG_CLOSE', name: historyDialogName }), [props]);

	useEffect(() => {
		let cancelled = false;
		void (async () => {
			const config = await gitHubConfig();
			if (!config) {
				setStatus(_('Connect GitHub to keep every version of your notes: press the GitHub button next to Synchronise.'));
				return;
			}
			const recordId = await recordIdOfNote(props.noteId);
			const record = recordId ? await NotesDB.get(recordId) : null;
			if (!recordId || !record?.sha) {
				setStatus(_('This note hasn\'t been backed up yet, so it has no history on GitHub. It will have once it is sent.'));
				return;
			}
			setContext({ config, recordId });
			setCurrent(record.content);
			try {
				const list = await listVersions(config, recordId);
				if (cancelled) return;
				setVersions(list);
				setStatus(list.length ? _('%d saved versions, newest first. Choose one to see it.', list.length) : _('No earlier versions.'));
			} catch (error) {
				if (!cancelled) setStatus(_('Couldn\'t load the history: %s', describeError(error)));
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [props.noteId]);

	const show = useCallback(async (version: CommitInfo) => {
		if (!context) return;
		setSelected({ sha: version.sha, date: version.date, content: null });
		try {
			const content = await versionContent(context.config, context.recordId, version.sha);
			setSelected(s => (s?.sha === version.sha ? { ...s, content: content ?? '' } : s));
		} catch (error) {
			setSelected(null);
			setStatus(_('Couldn\'t load this version: %s', describeError(error)));
		}
	}, [context]);

	const restore = useCallback(async () => {
		if (!selected?.content) return;
		const note = await Note.load(props.noteId);
		if (!note) return;
		await restoreNoteContent(props.noteId, selected.content);
		close();
		void shim.showToast(_('Restored the version from %s.', formatWhen(selected.date)), { type: ToastType.Success });
		await syncController().restored();
	}, [selected, props.noteId, close]);

	const parsed = selected?.content !== null && selected?.content !== undefined ? parseNote(selected.content) : null;
	const isCurrent = !!selected && selected.content === current;

	return (
		<Dialog onCancel={close} className="nb-backup-dialog nb-history-dialog">
			<div className="dialog-root nb-backup">
				<DialogTitle title={_('Version history')} justifyContent="flex-start" />
				<div className="dialog-content">
					<p className="nb-backup-help" role="status">{status}</p>
					<div className="nb-history">
						{versions.length ? (
							<ul className="nb-history-list">
								{versions.map((version, index) => (
									<li key={version.sha}>
										<button type="button" aria-current={selected?.sha === version.sha} onClick={() => void show(version)}>
											<span className="nb-history-date">{formatWhen(version.date)}{index === 0 ? ` · ${_('latest')}` : ''}</span>
											<span className="nb-history-message">{version.message}</span>
										</button>
									</li>
								))}
							</ul>
						) : null}
						{selected ? (
							<div className="nb-history-view">
								{parsed ? (
									<>
										<h2 className="nb-history-title">{parsed.title || _('Untitled')}</h2>
										{parsed.notebook || parsed.tags.length ? (
											<p className="nb-backup-help">{[parsed.notebook && _('Notebook: %s', parsed.notebook), parsed.tags.length ? _('Tags: %s', parsed.tags.join(', ')) : ''].filter(Boolean).join(' · ')}</p>
										) : null}
										<pre className="nb-history-body">{parsed.body}</pre>
									</>
								) : <p>{_('Loading…')}</p>}
								<Button level={ButtonLevel.Primary} title={isCurrent ? _('This is the current version') : _('Restore this version')} disabled={!parsed || isCurrent} onClick={() => void restore()} />
							</div>
						) : null}
					</div>
				</div>
				<div className="nb-backup-footer">
					<Button level={ButtonLevel.Secondary} title={_('Close')} onClick={close} />
				</div>
			</div>
		</Dialog>
	);
};

export default HistoryDialog;
