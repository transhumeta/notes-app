// Written for notes-app: backup and sync to the person's private GitHub
// repository, with the first app's sync (classicEngine.ts) and bridge.ts.
//
// - At start-up, notes from the first app and from GitHub are added to the
//   app before the screen shows.
// - A change in the app is sent when you open another note, after 20 seconds
//   without changes (at most 2 minutes after the first one), when you
//   switch away from the app, and with the Synchronise button.
// - Every 10 seconds while the app is open, it checks GitHub for changes from
//   other devices (one small request when nothing changed).
// - GitHub is connected in the Back up & sync dialog (ui/BackupDialog.tsx),
//   or by scanning the QR code another device shows. The connection is
//   shared with the first app (classic/).
import { Store } from 'redux';
import shim, { ToastType } from '@joplin/lib/shim';
import BaseModel from '@joplin/lib/BaseModel';
import Tag from '@joplin/lib/models/Tag';
import { refreshFolders } from '@joplin/lib/folders-screen-utils';
import { _ } from '@joplin/lib/locale';
import { AppState } from '../../packages/app-desktop/app.reducer';
import { gitHubConfig, GitHubConfig, NotesSync, SyncMessage } from './classicEngine';
import { connect, ConnectLink, DAY, TOKEN_WARNING } from './connection';
import runBridge from './bridge';

const QUIET_DELAY = 20 * 1000;
const MAX_DELAY = 2 * 60 * 1000;
const CHECK_EVERY = 10 * 1000;
const FULL_SYNC_EVERY = 5 * 60 * 1000;
const WATCH_EVERY = 2000;

const errorText = (message: SyncMessage) => {
	switch (message.kind) {
	case 'auth': return _('GitHub no longer accepts this device\'s token. It may have expired: add a new one (GitHub button, next to Synchronise).');
	case 'forbidden': return _('The token can\'t write to the notes repository. Check its permissions on GitHub.');
	case 'notfound': return _('The notes repository wasn\'t found on GitHub.');
	case 'ratelimit': return _('GitHub asked to wait a little. Your notes are sent with the next sync.');
	case 'network': return _('GitHub can\'t be reached. Your notes are sent when you\'re back online.');
	default: return message.message || _('The sync failed. It will try again.');
	}
};

export interface SyncStatus {
	config: GitHubConfig | null;
	syncing: boolean;
	lastSyncAt: number;
	error: string | null;
	errorKind: string | null;
}

let instance: NotesSyncController | null = null;
export const syncController = () => instance;

export default class NotesSyncController {
	private config: GitHubConfig | null = null;
	private syncing = false;
	private lastSyncAt = 0;
	private lastErrorKind: string | null = null;
	private statusListeners = new Set<()=> void>();
	// While a sync downloads many notes, the ones already downloaded are
	// added to the app every few seconds, not only at the end.
	private progressTimer: ReturnType<typeof setInterval> | null = null;
	private timer: ReturnType<typeof setTimeout> | null = null;
	private firstPendingAt = 0;
	private lastFullSync = 0;
	private signature = '';
	private manual = false;
	private lastError: string | null = null;

	public constructor(private store: Store<AppState>) {
		instance = this;
	}

	public status(): SyncStatus {
		return { config: this.config, syncing: this.syncing, lastSyncAt: this.lastSyncAt, error: this.lastError, errorKind: this.lastErrorKind };
	}

	public onStatus(listener: ()=> void) {
		this.statusListeners.add(listener);
		return () => this.statusListeners.delete(listener);
	}

	private statusChanged() {
		for (const listener of this.statusListeners) listener();
	}

	public openBackup() {
		this.store.dispatch({ type: 'DIALOG_OPEN', name: 'gitHubBackup' });
	}

	public openHistory(noteId: string) {
		this.store.dispatch({ type: 'DIALOG_OPEN', name: 'gitHubHistory', props: { noteId } });
	}

	// After connecting (or a new token) in the dialog: sends everything now.
	public async connected() {
		this.config = await gitHubConfig();
		this.lastError = null;
		this.lastErrorKind = null;
		this.report();
		this.statusChanged();
		await this.syncNow();
	}

	public async disconnected() {
		this.config = null;
		this.lastError = null;
		this.lastErrorKind = null;
		this.lastSyncAt = 0;
		this.report();
		this.statusChanged();
	}

	// After a version or a deleted note was restored.
	public async restored() {
		await this.bringIn();
		await this.watchApp();
		this.syncSoon(0);
	}

	// Opened from the QR code shown on another device.
	public async connectFromLink(link: ConnectLink) {
		try {
			const { config } = await connect(link.owner, link.repo, link.token, link.dates);
			void shim.showToast(_('Connected to %s. Your notes are syncing.', `${config.owner}/${config.repo}`), { type: ToastType.Success });
			await this.connected();
		} catch (error) {
			void shim.showToast(_('This setup code didn\'t work (%s). Show a new QR code on your other device and scan it again.', (error as Error).message), { type: ToastType.Error });
		}
	}

	// Two weeks before the token expires (GitHub doesn't let pages read the
	// date: it is one year from when the token was added, or as corrected).
	private warnAboutToken() {
		const expires = this.config?.tokenExpires;
		if (!expires || expires - Date.now() > TOKEN_WARNING) return;
		const days = Math.ceil((expires - Date.now()) / DAY);
		void shim.showToast(days > 0
			? _('Your GitHub token expires in %d days. Add a new one so syncing doesn\'t stop: press the GitHub button next to Synchronise.', days)
			: _('Your GitHub token may have expired. Add a new one: press the GitHub button next to Synchronise.'), { type: ToastType.Info });
	}

	// Before the screen shows: brings in the notes from the first app and from
	// GitHub (as last synced on this device).
	public async importNotes() {
		this.config = await gitHubConfig();
		try {
			if ((await runBridge()).appChanged) await this.refreshApp();
		} catch (error) {
			console.error('Notes: could not bring in the notes of the first app', error);
		}
		this.signature = await this.appSignature();
	}

	public start() {
		NotesSync.on(message => void this.onSyncMessage(message));
		this.report();
		setInterval(() => void this.watchApp(), WATCH_EVERY);
		setInterval(() => void this.checkRemote(), CHECK_EVERY);

		let selectedNoteId = this.store.getState().selectedNoteIds[0];
		this.store.subscribe(() => {
			const id = this.store.getState().selectedNoteIds[0];
			if (id === selectedNoteId) return;
			selectedNoteId = id;
			// Leaving a note sends it, as in the first app.
			if (this.firstPendingAt) void this.watchApp().then(() => this.syncSoon(500));
		});
		document.addEventListener('visibilitychange', () => {
			if (document.visibilityState === 'hidden') {
				void this.watchApp().then(() => (this.firstPendingAt ? this.syncNow() : undefined));
			} else {
				this.syncSoon(0);
			}
		});
		window.addEventListener('online', () => this.syncSoon(0));
		this.syncSoon(0);
		this.warnAboutToken();
	}

	// The Synchronise button (Joplin's synchronize command).
	public async synchronize(cancel: boolean) {
		if (cancel) {
			NotesSync.cancel();
			return;
		}
		this.config = await gitHubConfig();
		if (!this.config || ['auth', 'forbidden', 'notfound'].includes(this.lastErrorKind ?? '')) {
			this.openBackup();
			return;
		}
		this.manual = true;
		await this.syncNow();
	}

	private async appSignature() {
		const row = await BaseModel.db().selectOne(`SELECT
			(SELECT COUNT(*) || ':' || IFNULL(MAX(updated_time), 0) FROM notes) AS n,
			(SELECT COUNT(*) || ':' || IFNULL(MAX(updated_time), 0) FROM folders) AS f,
			(SELECT COUNT(*) || ':' || IFNULL(MAX(updated_time), 0) FROM note_tags) AS t,
			(SELECT COUNT(*) || ':' || IFNULL(MAX(updated_time), 0) FROM tags) AS g`);
		return JSON.stringify(row);
	}

	// Changes made in the app go to the sync database, and a sync is planned.
	private async watchApp() {
		const signature = await this.appSignature();
		if (signature === this.signature) return;
		this.signature = signature;
		const result = await runBridge();
		if (result.appChanged) await this.refreshApp();
		this.signature = await this.appSignature();
		if (!result.syncChanged) return;
		if (!this.firstPendingAt) this.firstPendingAt = Date.now();
		this.syncSoon(Math.max(0, Math.min(QUIET_DELAY, this.firstPendingAt + MAX_DELAY - Date.now())));
	}

	private async checkRemote() {
		if (document.visibilityState !== 'visible' || !navigator.onLine) return;
		if (!this.config) {
			// Connected in the classic app meanwhile?
			this.config = await gitHubConfig();
			if (this.config) this.syncSoon(0);
			return;
		}
		if (Date.now() - this.lastFullSync > FULL_SYNC_EVERY) {
			this.syncSoon(0);
			return;
		}
		// A change found here is brought into the app by onSyncMessage ('pulled').
		await NotesSync.check();
	}

	private syncSoon(delay: number) {
		if (this.timer) clearTimeout(this.timer);
		this.timer = setTimeout(() => {
			this.timer = null;
			void this.syncNow();
		}, delay);
	}

	private async syncNow() {
		if (this.timer) clearTimeout(this.timer);
		this.timer = null;
		this.config = await gitHubConfig();
		if (!this.config) {
			this.manual = false;
			this.report();
			return;
		}
		try {
			await runBridge();
			this.firstPendingAt = 0;
			this.lastFullSync = Date.now();
			await NotesSync.run();
		} catch {
			// Reported by onSyncMessage ('sync-error').
		}
	}

	private async onSyncMessage(message: SyncMessage) {
		switch (message.type) {
		case 'sync-start':
			this.syncing = true;
			this.progressTimer ??= setInterval(() => void this.bringIn(), 5000);
			this.statusChanged();
			this.store.dispatch({ type: 'SYNC_STARTED' });
			break;
		case 'sync-done':
		case 'pulled':
			await this.bringIn();
			if (message.type === 'sync-done') {
				this.stopProgress();
				this.syncing = false;
				this.lastSyncAt = Date.now();
				this.lastError = null;
				this.lastErrorKind = null;
				this.statusChanged();
				this.store.dispatch({ type: 'SYNC_COMPLETED' });
				this.report(Date.now());
				if (this.manual) void shim.showToast(_('Your notes are backed up on GitHub.'), { type: ToastType.Success });
				this.manual = false;
			}
			break;
		case 'sync-error':
			this.stopProgress();
			this.syncing = false;
			this.statusChanged();
			this.store.dispatch({ type: 'SYNC_COMPLETED' });
			// A cancelled sync (the app went into the background) isn't an error.
			if (message.kind === 'network' && document.visibilityState === 'hidden') break;
			if (/abort/i.test(message.message ?? '')) break;
			this.lastError = errorText(message);
			this.lastErrorKind = message.kind ?? null;
			this.statusChanged();
			this.report(Date.now());
			if (this.manual || message.kind === 'auth') void shim.showToast(this.lastError, { type: ToastType.Error });
			this.manual = false;
			break;
		case 'conflict':
			void shim.showToast(_('"%s" was changed here and on another device. Both versions are kept: this one as a "(conflict copy)" note.', message.title ?? ''), { type: ToastType.Info });
			break;
		case 'config-changed':
			// Connected, disconnected or a new token in the first app.
			this.config = await gitHubConfig();
			this.lastError = null;
			this.lastErrorKind = null;
			this.report();
			this.statusChanged();
			if (this.config) this.syncSoon(0);
			break;
		}
	}

	private stopProgress() {
		if (this.progressTimer) clearInterval(this.progressTimer);
		this.progressTimer = null;
	}

	// Changes from other devices (written to the sync database) into the app.
	private async bringIn() {
		try {
			if ((await runBridge()).appChanged) await this.refreshApp();
			this.signature = await this.appSignature();
		} catch (error) {
			console.error('Notes: could not bring in changes from GitHub', error);
		}
	}

	// Notebooks, tags and the note list, after notes were added or changed.
	private async refreshApp() {
		const dispatch = this.store.dispatch;
		await refreshFolders(dispatch, this.store.getState().selectedFolderId);
		dispatch({ type: 'TAG_UPDATE_ALL', items: await Tag.allWithNotes() });
		dispatch({ type: 'NOTE_IS_INSERTING_NOTES', value: false });
	}

	// The text under the Synchronise button (with "Show sync report").
	private report(completedTime = 0) {
		const lines: string[] = [];
		if (!this.config) {
			lines.push(_('Not backed up. Press Synchronise to connect GitHub.'));
		} else {
			lines.push(_('Backed up to %s', `${this.config.owner}/${this.config.repo}`));
			if (completedTime) lines.push(_('Last sync: %s', new Date(completedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })));
		}
		if (this.lastError) lines.push(this.lastError);
		this.store.dispatch({
			type: 'SYNC_REPORT_UPDATE',
			report: { errors: this.lastError ? [this.lastError] : [], completedTime: completedTime || undefined, notesAppLines: lines },
		});
	}
}
