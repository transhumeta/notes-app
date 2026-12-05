// Written for notes-app: the "Back up & sync" dialog. Connects this device to
// the person's private GitHub repository (the token steps), and once
// connected: sync now, the phone QR code, a new token, the token's expiry
// date, restoring deleted notes, and disconnecting. Opened from the GitHub
// button next to Synchronise, or by Synchronise when not connected.
import * as React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Dispatch } from 'redux';
import { _ } from '@joplin/lib/locale';
import Dialog from '@joplin/lib/components/Dialog';
import DialogTitle from '../../../packages/app-desktop/gui/DialogTitle';
import Button, { ButtonLevel } from '../../../packages/app-desktop/gui/Button/Button';
import bridge from '../../../platform/app-desktop/services/bridge';
import { GitHubConfig, RepoInfo } from '../classicEngine';
import { connect, connectLink, describeError, disconnect, looksLikeToken, newRepoUrl, parseRepo, privateRepos, setTokenExpiry, tokenUrl } from '../connection';
import { DeletedNote, listDeleted, restoreDeleted } from '../history';
import { syncController, SyncStatus } from '..';

export const backupDialogName = 'gitHubBackup';

const formatDate = (ts: number) => new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
const formatWhen = (iso: string) => new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const formatTime = (ts: number) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const useSyncStatus = (): SyncStatus => {
	const controller = syncController();
	const [status, setStatus] = useState(() => controller.status());
	useEffect(() => {
		const stop = controller.onStatus(() => setStatus(controller.status()));
		return () => {
			stop();
		};
	}, [controller]);
	return status;
};

interface TokenFormProps {
	// Set when replacing the token of an existing connection.
	config: GitHubConfig | null;
	onConnected: (message: string)=> void;
}

const TokenForm: React.FC<TokenFormProps> = ({ config, onConnected }) => {
	const [token, setToken] = useState('');
	const [error, setError] = useState('');
	const [busy, setBusy] = useState(false);
	const [choices, setChoices] = useState<RepoInfo[]>([]);
	const [askRepo, setAskRepo] = useState(false);
	const [repoText, setRepoText] = useState('');
	const tokenRef = useRef<HTMLInputElement>(null);

	const connectTo = useCallback(async (owner: string, repo: string, value: string) => {
		setBusy(true);
		setError('');
		try {
			const { config: connected, sameRepo } = await connect(owner, repo, value);
			onConnected(sameRepo ? _('Token updated.') : _('Connected to %s.', `${connected.owner}/${connected.repo}`));
		} catch (err) {
			setError((err as Error).message);
		} finally {
			setBusy(false);
		}
	}, [onConnected]);

	const submit = useCallback(async (value = token) => {
		const trimmed = value.trim();
		if (busy) return;
		if (!trimmed) {
			setError(_('Paste the token you created on GitHub.'));
			return;
		}
		if (config) return connectTo(config.owner, config.repo, trimmed);
		if (askRepo) {
			const parsed = parseRepo(repoText);
			if (!parsed) {
				setError(_('Enter the repository as username/repository, for example octocat/notes.'));
				return;
			}
			return connectTo(parsed.owner, parsed.repo, trimmed);
		}
		setBusy(true);
		setError('');
		let repos: RepoInfo[];
		try {
			repos = await privateRepos(trimmed);
		} catch (err) {
			setBusy(false);
			const kind = (err as { kind?: string }).kind;
			if (kind === 'forbidden' || kind === 'notfound') {
				setAskRepo(true);
				setError(_('Couldn\'t look up your repositories with this token. Enter the repository\'s name instead.'));
			} else {
				setError(describeError(err, true));
			}
			return;
		}
		setBusy(false);
		if (!repos.length) {
			setError(_('This token can\'t reach a private repository. Create it again on GitHub and, under Repository access, choose Only select repositories and pick your notes repository.'));
		} else if (repos.length === 1) {
			await connectTo(repos[0].owner.login, repos[0].name, trimmed);
		} else {
			setChoices(repos);
		}
	}, [token, busy, config, askRepo, repoText, connectTo]);

	const paste = useCallback(async () => {
		setError('');
		let text = '';
		try {
			text = (await navigator.clipboard.readText()).trim();
		} catch {
			// The browser didn't allow reading the clipboard.
		}
		if (!text) {
			tokenRef.current?.focus();
			setError(_('Couldn\'t read the clipboard. Long-press (or right-click) the box and choose Paste.'));
			return;
		}
		setToken(text);
		if (looksLikeToken(text)) await submit(text);
		else setError(_('That doesn\'t look like a GitHub token. Copy the token on GitHub, then press Paste again.'));
	}, [submit]);

	return (
		<div className="nb-backup-form">
			<ol className="nb-backup-steps">
				<li>
					<p>
						<a className="nb-backup-link-button" href={tokenUrl(config)} target="_blank" rel="noreferrer">{_('Create a token on GitHub')}</a>
					</p>
					<p className="nb-backup-help">{_('GitHub opens with the name, a one-year expiry and the right permission (Contents: Read and write) filled in. Under Repository access, choose Only select repositories and pick your notes repository. Then press Generate token and copy it.')}</p>
					{config ? null : <p className="nb-backup-help">{_('No repository for your notes yet?')} <a href={newRepoUrl} target="_blank" rel="noreferrer">{_('Create a private one')}</a> {_('first.')}</p>}
				</li>
				<li>
					<label htmlFor="nb-backup-token">{_('Paste the token here:')}</label>
					<div className="nb-backup-row">
						<input id="nb-backup-token" ref={tokenRef} className="nb-backup-input" type="password" autoComplete="off" spellCheck={false}
							placeholder="github_pat_…" value={token} onChange={event => setToken(event.target.value)}
							onKeyDown={event => {
								if (event.key === 'Enter') void submit();
							}} />
						<Button level={ButtonLevel.Secondary} title={_('Paste')} onClick={() => void paste()} disabled={busy} />
					</div>
					{askRepo ? (
						<>
							<label htmlFor="nb-backup-repo">{_('Repository (username/repository):')}</label>
							<input id="nb-backup-repo" className="nb-backup-input" type="text" value={repoText} onChange={event => setRepoText(event.target.value)} placeholder="octocat/notes" />
						</>
					) : null}
					{choices.length ? (
						<div className="nb-backup-choices" role="group" aria-label={_('Choose the repository for your notes')}>
							<p>{_('This token can reach several private repositories. Which one is for your notes?')}</p>
							{choices.map(repo => (
								<Button key={`${repo.owner.login}/${repo.name}`} level={ButtonLevel.Secondary} title={`${repo.owner.login}/${repo.name}`} disabled={busy}
									onClick={() => void connectTo(repo.owner.login, repo.name, token.trim())} />
							))}
						</div>
					) : null}
					<div className="nb-backup-row">
						<Button level={ButtonLevel.Primary} title={busy ? _('Connecting…') : config ? _('Save new token') : _('Connect')} disabled={busy}
							onClick={() => void submit()} />
					</div>
				</li>
			</ol>
			{error ? <p className="nb-backup-error" role="alert">{error}</p> : null}
		</div>
	);
};

const QR_SECONDS = 120;

const QrPanel: React.FC<{ config: GitHubConfig; onHide: ()=> void }> = ({ config, onHide }) => {
	const [svg, setSvg] = useState('');
	const [left, setLeft] = useState(QR_SECONDS);

	useEffect(() => {
		let cancelled = false;
		void (async () => {
			const { default: qrcode } = await import('qrcode-generator');
			const qr = qrcode(0, 'M');
			qr.addData(connectLink(config));
			qr.make();
			if (!cancelled) setSvg(qr.createSvgTag({ cellSize: 4, margin: 4, scalable: true }));
		})();
		return () => {
			cancelled = true;
		};
	}, [config]);

	useEffect(() => {
		if (left <= 0) {
			onHide();
			return () => {};
		}
		const timer = setTimeout(() => setLeft(left - 1), 1000);
		return () => clearTimeout(timer);
	}, [left, onHide]);

	return (
		<div className="nb-backup-panel nb-backup-qr">
			<p>{_('Scan this with your phone\'s camera. The phone opens Notes and connects to the same repository, with no typing.')}</p>
			<div className="nb-backup-qr-code" aria-label={_('QR code')} role="img" dangerouslySetInnerHTML={{ __html: svg }} />
			<p className="nb-backup-help">{_('Anyone who sees this code could read your notes, so it hides itself in %s.', `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`)}</p>
			<Button level={ButtonLevel.Secondary} title={_('Hide the code')} onClick={onHide} />
		</div>
	);
};

const DeletedPanel: React.FC<{ config: GitHubConfig }> = ({ config }) => {
	const [items, setItems] = useState<DeletedNote[] | null>(null);
	const [error, setError] = useState('');
	const [states, setStates] = useState<Record<string, string>>({});

	useEffect(() => {
		listDeleted(config).then(setItems, err => setError(_('Couldn\'t load deleted notes: %s', describeError(err))));
	}, [config]);

	const restore = async (item: DeletedNote) => {
		setStates(s => ({ ...s, [item.sha]: _('Restoring…') }));
		try {
			const restored = await restoreDeleted(config, item);
			await syncController().restored();
			setStates(s => ({ ...s, [item.sha]: restored ? _('Restored') : _('Already restored') }));
		} catch (err) {
			setStates(s => ({ ...s, [item.sha]: '' }));
			setError(_('Couldn\'t restore it: %s', (err as { kind?: string }).kind ? describeError(err) : (err as Error).message));
		}
	};

	return (
		<div className="nb-backup-panel">
			<h2>{_('Deleted notes')}</h2>
			{error ? <p className="nb-backup-error">{error}</p> : null}
			{!items && !error ? <p>{_('Looking for deleted notes…')}</p> : null}
			{items && !items.length ? <p>{_('No deleted notes found.')}</p> : null}
			{items?.length ? (
				<ul className="nb-backup-list">
					{items.map(item => (
						<li key={item.sha}>
							<span className="nb-backup-list-text">
								<span className="nb-backup-list-title">{item.title}</span>
								<span className="nb-backup-help">{_('Deleted %s', formatWhen(item.date))}</span>
							</span>
							<Button level={ButtonLevel.Secondary} title={states[item.sha] || _('Restore')} disabled={!!states[item.sha]} onClick={() => void restore(item)} />
						</li>
					))}
				</ul>
			) : null}
		</div>
	);
};

const ExpiryEditor: React.FC<{ config: GitHubConfig }> = ({ config }) => {
	const [editing, setEditing] = useState(false);
	const [value, setValue] = useState(() => (config.tokenExpires ? new Date(config.tokenExpires).toISOString().slice(0, 10) : ''));
	const save = async () => {
		const date = Date.parse(`${value}T12:00:00`);
		if (Number.isNaN(date)) return;
		await setTokenExpiry(date);
		await syncController().connected();
		setEditing(false);
	};
	if (!editing) {
		return (
			<p className="nb-backup-help">
				{config.tokenExpires ? _('The token expires around %s.', formatDate(config.tokenExpires)) : _('The token\'s expiry date isn\'t known.')}{' '}
				<button type="button" className="nb-backup-text-button" onClick={() => setEditing(true)}>{_('Correct the date')}</button>
			</p>
		);
	}
	return (
		<div className="nb-backup-row">
			<label htmlFor="nb-backup-expiry">{_('The token expires on:')}</label>
			<input id="nb-backup-expiry" className="nb-backup-input -date" type="date" value={value} onChange={event => setValue(event.target.value)} />
			<Button level={ButtonLevel.Secondary} title={_('Save')} onClick={() => void save()} />
		</div>
	);
};

interface Props {
	themeId: number;
	dispatch: Dispatch;
}

type Panel = 'none' | 'token' | 'qr' | 'deleted';

const BackupDialog: React.FC<Props> = props => {
	const status = useSyncStatus();
	const [panel, setPanel] = useState<Panel>('none');
	const [message, setMessage] = useState('');
	const config = status.config;
	const authProblem = !!config && ['auth', 'forbidden', 'notfound'].includes(status.errorKind ?? '');

	const close = useCallback(() => props.dispatch({ type: 'DIALOG_CLOSE', name: backupDialogName }), [props]);
	const hideQr = useCallback(() => setPanel('none'), []);

	const onConnected = useCallback(async (text: string) => {
		setPanel('none');
		setMessage(text);
		await syncController().connected();
	}, []);

	const onDisconnect = async () => {
		const ok = await bridge().showConfirmMessageBox(_('Disconnect this device from GitHub?\n\nYour notes stay on this device, and on GitHub. Changes made here are no longer backed up until you connect again.'), { buttons: [_('Disconnect'), _('Cancel')] });
		if (!ok) return;
		await disconnect();
		await syncController().disconnected();
		setPanel('none');
		setMessage(_('Disconnected. Your notes are still on this device.'));
	};

	const statusLine = !config ? null
		: status.syncing ? _('Syncing…')
			: status.error ? status.error
				: status.lastSyncAt ? _('Your notes are backed up. Last sync: %s.', formatTime(status.lastSyncAt))
					: _('Your notes sync automatically.');

	return (
		<Dialog onCancel={close} className="nb-backup-dialog">
			<div className="dialog-root nb-backup">
				<DialogTitle title={config ? _('Back up & sync') : _('Back up your notes to GitHub')} justifyContent="flex-start" />
				<div className="dialog-content">
					{message ? <p className="nb-backup-message" role="status">{message}</p> : null}
					{!config ? (
						<>
							<p>{_('Your notes are saved in this browser. Connect GitHub to back them up to your own private repository, as Markdown files with every version kept, and to sync them between your devices.')}</p>
							<p className="nb-backup-help">{_('On a phone it is quicker to scan a QR code: on your computer, once connected, open this dialog and choose "Show QR code for your phone".')}</p>
							<TokenForm config={null} onConnected={text => void onConnected(text)} />
						</>
					) : (
						<>
							<p>{_('Connected to')} <strong>{`${config.owner}/${config.repo}`}</strong>.</p>
							<p className={status.error ? 'nb-backup-error' : 'nb-backup-help'} role="status">{statusLine}</p>
							{authProblem || panel === 'token' ? (
								<div className="nb-backup-panel">
									<h2>{_('Add a new token')}</h2>
									<TokenForm config={config} onConnected={text => void onConnected(text)} />
								</div>
							) : null}
							<div className="nb-backup-actions">
								<Button level={ButtonLevel.Primary} iconName="icon-sync" title={_('Sync now')} disabled={status.syncing} onClick={() => void syncController().synchronize(false)} />
								{!authProblem ? <Button level={ButtonLevel.Secondary} iconName="fas fa-qrcode" title={_('Show QR code for your phone')} onClick={() => setPanel(panel === 'qr' ? 'none' : 'qr')} /> : null}
								<Button level={ButtonLevel.Secondary} iconName="fas fa-trash-restore" title={_('Restore deleted notes')} onClick={() => setPanel(panel === 'deleted' ? 'none' : 'deleted')} />
								{!authProblem ? <Button level={ButtonLevel.Secondary} iconName="fas fa-key" title={_('Add a new token')} onClick={() => setPanel(panel === 'token' ? 'none' : 'token')} /> : null}
							</div>
							{panel === 'qr' && !authProblem ? <QrPanel config={config} onHide={hideQr} /> : null}
							{panel === 'deleted' ? <DeletedPanel config={config} /> : null}
							<ExpiryEditor key={config.tokenExpires ?? 0} config={config} />
							<p className="nb-backup-help">
								{_('Every version of every note is in the repository\'s history. To see a note\'s earlier versions, use the clock button above the note.')}
							</p>
							<p><button type="button" className="nb-backup-text-button -danger" onClick={() => void onDisconnect()}>{_('Disconnect this device')}</button></p>
						</>
					)}
				</div>
				<div className="nb-backup-footer">
					<Button level={ButtonLevel.Secondary} title={_('Close')} onClick={close} />
				</div>
			</div>
		</Dialog>
	);
};

export default BackupDialog;
