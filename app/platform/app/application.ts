// Adapted for notes-app on 2026-11-30 from Joplin d3e0bc8ffd06:
// lib/BaseApplication.ts (start-up, Redux store, generalMiddleware,
// refreshNotes) and app-desktop/app.ts (desktop start-up tasks and
// middleware). AGPL-3.0-or-later, like the code it comes from.
//
// Left out because the browser version doesn't have them: sync and its
// scheduling, end-to-end encryption, the decryption worker and resource
// fetcher, plugins, the Web Clipper server, the tray, auto-update, profiles,
// the external editor watcher and everything AI.
import { applyMiddleware, createStore, Dispatch, Store } from 'redux';
import Logger, { LogLevel, TargetType } from '@joplin/utils/Logger';
import { setDateFormat, setTimeFormat, setTimeLocale } from '@joplin/utils/time';
import JoplinDatabase from '@joplin/lib/JoplinDatabase';
import BaseModel from '@joplin/lib/BaseModel';
import BaseItem from '@joplin/lib/models/BaseItem';
import Note from '@joplin/lib/models/Note';
import Folder from '@joplin/lib/models/Folder';
import Tag from '@joplin/lib/models/Tag';
import NoteTag from '@joplin/lib/models/NoteTag';
import Resource from '@joplin/lib/models/Resource';
import MasterKey from '@joplin/lib/models/MasterKey';
import Revision from '@joplin/lib/models/Revision';
import Setting, { AppType, Env } from '@joplin/lib/models/Setting';
import KeychainService from '@joplin/lib/services/keychain/KeychainService';
import SyncTargetRegistry from '@joplin/lib/SyncTargetRegistry';
import SyncTargetNone from '@joplin/lib/SyncTargetNone';
import { reg } from '@joplin/lib/registry';
import time from '@joplin/lib/time';
import { _, setLocale } from '@joplin/lib/locale';
import sharedReducer, { defaultWindowId, getNotesParent, parseNotesParent, serializeNotesParent, setStore, State, stateUtils } from '@joplin/lib/reducer';
import { refreshFolders, scheduleRefreshFolders } from '@joplin/lib/folders-screen-utils';
import reduxSharedMiddleware from '@joplin/lib/components/shared/reduxSharedMiddleware';
import SearchEngine, { ComplexTerm, ProcessResultsRow } from '@joplin/lib/services/search/SearchEngine';
import SearchEngineUtils from '@joplin/lib/services/search/SearchEngineUtils';
import KeymapService from '@joplin/lib/services/KeymapService';
import BaseService from '@joplin/lib/services/BaseService';
import RevisionService from '@joplin/lib/services/RevisionService';
import EncryptionService from '@joplin/lib/services/e2ee/EncryptionService';
import ShareService from '@joplin/lib/services/share/ShareService';
import CommandService, { CommandRuntime } from '@joplin/lib/services/CommandService';
import shim, { ToastType } from '@joplin/lib/shim';
import PerFolderSortOrderService from '@joplin/lib/services/sortOrder/PerFolderSortOrderService';
import resourceEditWatcherReducer, { defaultState as resourceEditWatcherDefaultState } from '@joplin/lib/services/ResourceEditWatcher/reducer';
import { ALL_NOTES_FILTER_ID } from '@joplin/lib/reserved-ids';
import { NoteEntity } from '@joplin/lib/services/database/types';
import appReducer, { AppState, createAppDefaultState } from '../../packages/app-desktop/app.reducer';
import initializeCommandService from '../../packages/app-desktop/utils/initializeCommandService';
import menuCommandNames from '../../packages/app-desktop/gui/menuCommandNames';
import shimInitBrowser from './shimInitBrowser';
import DatabaseDriverBrowser from './storage/DatabaseDriverBrowser';

const packageInfo = require('../app-desktop/packageInfo.js');

// Same rule as Joplin: keep the selected note when switching to "All notes"
// unless it is in the trash or a conflict.
const shouldPreserveSelectedNoteOnSmartFilterSelect = (state: State, smartFilterId: string) => {
	if (smartFilterId !== ALL_NOTES_FILTER_ID) return true;
	const selectedNote = stateUtils.selectedNote(state);
	return !!selectedNote && !selectedNote.deleted_time && !selectedNote.is_conflict;
};

// Redux actions are heterogeneous in Joplin; the middleware reads their fields structurally.
type Action = { type: string; [key: string]: any }; // eslint-disable-line @typescript-eslint/no-explicit-any

export interface StartOptions {
	// Called once, with an empty database, to add the first notebooks and notes.
	seed?: ()=> Promise<void>;
	// Keep notes between visits (in IndexedDB). Default true.
	persist?: boolean;
	// What the Synchronise button does (Joplin's synchronize command). Without
	// it, the button says that sync isn't available.
	synchronize?: (cancel: boolean)=> Promise<void>;
}

export default class BrowserApplication {
	private store_: Store<AppState> | null = null;
	private database_: JoplinDatabase | null = null;
	private driver_: DatabaseDriverBrowser | null = null;
	private refreshNotesEvent_ = { cancelled: false };

	public store() {
		return this.store_;
	}

	public database() {
		return this.database_;
	}

	public dispatch(action: Action) {
		return this.store_?.dispatch(action);
	}

	// Saves any pending database changes to browser storage now.
	public async flush() {
		await this.driver_?.flush();
	}

	public async start(options: StartOptions = {}) {
		shimInitBrowser(packageInfo.version);

		const globalLogger = new Logger();
		globalLogger.addTarget(TargetType.Console);
		globalLogger.setLevel(LogLevel.Warn);
		Logger.initializeGlobalLogger(globalLogger);
		reg.setLogger(globalLogger);
		BaseService.logger_ = globalLogger;

		Setting.setConstant('appId', 'net.cozic.joplin-desktop');
		Setting.setConstant('appName', 'joplin-desktop');
		Setting.setConstant('appType', AppType.Desktop);
		Setting.setConstant('env', Env.Prod);
		Setting.setConstant('profileDir', '/profile');
		Setting.setConstant('rootProfileDir', '/profile');
		Setting.setConstant('homeDir', '/home');
		Setting.setConstant('tempDir', '/profile/tmp');
		Setting.setConstant('cacheDir', '/profile/cache');
		Setting.setConstant('resourceDirName', 'resources');
		Setting.setConstant('resourceDir', '/profile/resources');
		Setting.setConstant('pluginDir', '/profile/plugins');
		Setting.setConstant('pluginDataDir', '/profile/plugin-data');
		Setting.setConstant('pluginAssetDir', '/profile/plugin-assets');
		Setting.setConstant('isSubProfile', false);
		// Settings are kept in the database (and so in the browser snapshot)
		// rather than in a settings.json file.
		Setting.allowFileStorage = false;

		// The only sync target is "none": parts of the screen look it up.
		SyncTargetRegistry.addClass(SyncTargetNone);

		BaseItem.loadClass('Note', Note);
		BaseItem.loadClass('Folder', Folder);
		BaseItem.loadClass('Resource', Resource);
		BaseItem.loadClass('Tag', Tag);
		BaseItem.loadClass('NoteTag', NoteTag);
		BaseItem.loadClass('MasterKey', MasterKey);
		BaseItem.loadClass('Revision', Revision);

		this.driver_ = new DatabaseDriverBrowser({ persist: options.persist !== false });
		this.database_ = new JoplinDatabase(this.driver_);
		this.database_.setLogger(globalLogger);
		performance.mark('notes-app:db-open-start');
		await this.database_.open({ name: 'joplin' });
		performance.mark('notes-app:db-open-done');
		BaseModel.setDb(this.database_);
		reg.setDb(this.database_);

		KeychainService.instance().enabled = false;
		Setting.setKeychainService(KeychainService.instance());
		await Setting.load();
		performance.mark('notes-app:settings-loaded');

		// From BaseApplication.start().
		if (Setting.value('firstStart')) {
			Setting.setValue('locale', navigator.language === 'en-US' ? 'en_US' : 'en_GB');
			Setting.skipMigrations();
			// A new browser profile has no older editor settings, so there is
			// nothing for the editor's migration banner to announce.
			Setting.setValue('editor.migration', 1);
			// The desktop app looks up where a note was written from the IP
			// address, with a web service. The browser version sends nothing.
			Setting.setValue('trackLocation', false);
			Setting.setValue('firstStart', false);
		} else {
			await Setting.applyMigrations();
		}
		Setting.setValue('db.fuzzySearchEnabled', 0);
		// Underline (the editor's Underline button) is Joplin's ++insert++
		// syntax, an option in Joplin's settings. The browser version has no
		// settings screen, so it is always on.
		Setting.setValue('markdown.plugin.insert', true);
		// Joplin's own note history (revisions, in this database) is off:
		// every version is kept on GitHub instead (the clock button above the
		// note). Collecting revisions after hundreds of notes arrived at once
		// (the daily job notes) redrew the whole screen after each small batch,
		// which froze phones for seconds.
		Setting.setValue('revisionService.enabled', false);
		// Notes in the Trash are never deleted for good by themselves (Joplin
		// can do it after 90 days). Deleted notes are also kept on GitHub, in
		// archive/notes/ of the notes repository.
		Setting.setValue('trash.autoDeletionEnabled', false);

		setLocale(Setting.value('locale'));
		this.applyDateFormats();

		// From BaseApplication.start(): services the models call when saving.
		BaseItem.revisionService_ = RevisionService.instance();
		BaseItem.encryptionService_ = EncryptionService.instance();
		BaseItem.shareService_ = ShareService.instance();
		Resource.shareService_ = ShareService.instance();

		SearchEngine.instance().setDb(this.database_);
		SearchEngine.instance().setLogger(globalLogger);

		const isEmpty = !(await Folder.all()).length && !(await Note.all()).length;
		if (isEmpty && options.seed) {
			await options.seed();
		}
		// The search index catches up in the background: after many notes
		// arrived, waiting for it here delayed the start by seconds on phones.
		void SearchEngine.instance().syncTables().then(() => performance.mark('notes-app:search-synced'));

		this.initRedux();

		this.replaceDesktopOnlyCommands(options);
		initializeCommandService(this.store_, false);
		this.registerBrowserCommands();
		// Like Joplin desktop: only commands that appear in the menu can have shortcuts.
		KeymapService.instance().initialize(menuCommandNames());
		PerFolderSortOrderService.initialize();

		// The store was created after the settings were loaded, so it never
		// received SETTING_UPDATE_ALL: send it now.
		Setting.dispatchUpdateAll();

		await refreshFolders(this.store_.dispatch, '');
		this.dispatch({ type: 'TAG_UPDATE_ALL', items: await Tag.allWithNotes() });

		await this.sendInitialSelection();
		performance.mark('notes-app:selection-sent');

		// From app-desktop/gui/Root.tsx initialize().
		this.dispatch({ type: 'EDITOR_CODE_VIEW_CHANGE', value: Setting.value('editor.codeView') });
		this.dispatch({ type: 'NOTE_VISIBLE_PANES_SET', panes: Setting.value('noteVisiblePanes') });

		// Note history, as in the desktop app: after start-up, old versions
		// of changed notes are saved from time to time.
		setTimeout(() => RevisionService.instance().runInBackground(), 1000);

		await this.flush();
	}

	// Commands whose desktop version needs something the browser version
	// doesn't have. Their buttons and menu items stay where Joplin puts them,
	// and explain themselves when used. Components register some commands
	// when they mount, so this applies to every registration.
	private replaceDesktopOnlyCommands(options: StartOptions) {
		const unavailable: Record<string, string> = {
			synchronize: _('Sync between devices is not part of the browser version yet. Your notes are kept in this browser.'),
			attachFile: _('Attachments are not part of the browser version yet.'),
			toggleEditors: _('The Rich Text editor is not part of the browser version yet.'),
			toggleExternalEditing: _('Editing a note in another app needs the desktop version of Joplin.'),
			startExternalEditing: _('Editing a note in another app needs the desktop version of Joplin.'),
			showSpellCheckerMenu: _('Choosing spell checker languages needs the desktop version of Joplin.'),
			config: _('Settings are not part of the browser version yet.'),
			exportPdf: _('Exporting notes needs the desktop version of Joplin.'),
			openNoteInNewWindow: _('Opening a note in a new window needs the desktop version of Joplin.'),
		};

		const commandService = CommandService.instance();
		const registerRuntime = commandService.registerRuntime.bind(commandService);
		if (options.synchronize) delete unavailable.synchronize;
		commandService.registerRuntime = (name: string, runtime: CommandRuntime, allowMultiple = false) => {
			if (name === 'synchronize' && options.synchronize) {
				const synchronize = options.synchronize;
				return registerRuntime(name, {
					...runtime,
					// The sidebar passes true to cancel a running sync.
					execute: async (_context, cancel = false) => synchronize(!!cancel),
				}, allowMultiple);
			}
			if (!Object.prototype.hasOwnProperty.call(unavailable, name)) return registerRuntime(name, runtime, allowMultiple);
			return registerRuntime(name, {
				...runtime,
				execute: async () => {
					await shim.showToast(unavailable[name], { type: ToastType.Info });
				},
			}, allowMultiple);
		};
	}

	// Commands that only the browser version has.
	private registerBrowserCommands() {
		const commandService = CommandService.instance();

		// Deep dark mode, as in ColorNote: switches between Joplin's Light
		// theme and its all-black OLED Dark theme.
		commandService.registerDeclaration({
			name: 'toggleDeepDarkMode',
			label: () => _('Deep dark mode'),
			iconName: 'fas fa-moon',
		});
		commandService.registerRuntime('toggleDeepDarkMode', {
			execute: async () => {
				const isDeepDark = Setting.value('theme') === Setting.THEME_OLED_DARK;
				Setting.setValue('themeAutoDetect', false);
				Setting.setValue('theme', isDeepDark ? Setting.THEME_LIGHT : Setting.THEME_OLED_DARK);
			},
		});
	}

	private applyDateFormats() {
		time.setLocale(Setting.value('locale'));
		setTimeLocale(Setting.value('locale'));
		setDateFormat(Setting.value('dateFormat'));
		setTimeFormat(Setting.value('timeFormat'));
		time.setDateFormat(Setting.value('dateFormat'));
		time.setTimeFormat(Setting.value('timeFormat'));
	}

	private reducer = (state: AppState = createAppDefaultState(resourceEditWatcherDefaultState), action: Action): AppState => {
		// Same order as Joplin desktop: the desktop reducer, the resource
		// watcher reducer, then Joplin's shared reducer.
		let newState = appReducer(state, action);
		newState = resourceEditWatcherReducer(newState, action) as AppState;
		newState = sharedReducer(newState, action) as AppState;
		return newState;
	};

	private initRedux() {
		const middleware = (store: Store<AppState>) => (next: Dispatch) => (action: Action) => {
			return this.generalMiddleware(store, next, action);
		};
		this.store_ = createStore(this.reducer, applyMiddleware(middleware as never));
		setStore(this.store_);
		BaseModel.dispatch = this.store_.dispatch;
	}

	private async sendInitialSelection() {
		let notesParent = parseNotesParent(Setting.value('notesParent'), Setting.value('activeFolderId'));
		if (notesParent.type === 'Tag' && !(await Tag.load(notesParent.selectedItemId))) {
			notesParent = { type: 'Folder', selectedItemId: Setting.value('activeFolderId') };
		}
		if (notesParent.type === 'Folder' && !notesParent.selectedItemId) {
			const folders = await Folder.all({ order: [{ by: 'title', dir: 'ASC' }] });
			if (folders.length) notesParent = { type: 'Folder', selectedItemId: folders[0].id };
		}

		if (notesParent.type === 'SmartFilter') {
			this.dispatch({ type: 'SMART_FILTER_SELECT', id: notesParent.selectedItemId });
		} else if (notesParent.type === 'Tag') {
			this.dispatch({ type: 'TAG_SELECT', id: notesParent.selectedItemId });
		} else {
			this.dispatch({ type: 'FOLDER_SELECT', id: notesParent.selectedItemId });
		}

		this.dispatch({ type: 'FOLDER_SET_COLLAPSED_ALL', ids: Setting.value('collapsedFolderIds') });
	}

	// Ported from BaseApplication.refreshNotes().
	private async refreshNotes(state: State, useSelectedNoteId = false, noteHash = '') {
		if (this.store_.getState().windowId !== state.windowId) return;

		this.refreshNotesEvent_.cancelled = true;
		const event = { cancelled: false };
		this.refreshNotesEvent_ = event;

		let parentType: string | number = state.notesParentType;
		let parentId: string = null;
		if (parentType === 'Folder') {
			parentId = state.selectedFolderId;
			parentType = BaseModel.TYPE_FOLDER;
		} else if (parentType === 'Tag') {
			parentId = state.selectedTagId;
			parentType = BaseModel.TYPE_TAG;
		} else if (parentType === 'Search') {
			parentId = state.selectedSearchId;
			parentType = BaseModel.TYPE_SEARCH;
		} else if (parentType === 'SmartFilter') {
			parentId = state.selectedSmartFilterId;
			parentType = BaseModel.TYPE_SMART_FILTER;
		}

		const options = {
			order: stateUtils.notesOrder(state.settings),
			uncompletedTodosOnTop: Setting.value('uncompletedTodosOnTop'),
			showCompletedTodos: Setting.value('showCompletedTodos'),
			caseInsensitive: true,
		};
		const source = JSON.stringify({ options, parentId });

		let notes: NoteEntity[] = [];
		let highlightedWords: (ComplexTerm | string)[] = [];
		let searchResults: ProcessResultsRow[] = [];

		if (parentId) {
			if (parentType === Folder.modelType()) {
				notes = await Note.previews(parentId, options);
			} else if (parentType === Tag.modelType()) {
				notes = await Tag.notes(parentId, options);
			} else if (parentType === BaseModel.TYPE_SEARCH) {
				const search = BaseModel.byId(state.searches, parentId);
				const response = await SearchEngineUtils.notesForQuery(search.query_pattern, true, { appendWildCards: true });
				notes = response.notes;
				searchResults = response.results;
				const parsedQuery = await SearchEngine.instance().parseQuery(search.query_pattern);
				highlightedWords = SearchEngine.instance().allParsedQueryTerms(parsedQuery);
			} else if (parentType === BaseModel.TYPE_SMART_FILTER) {
				notes = await Note.previews(parentId, options);
			}
		}

		if (this.store_.getState().windowId !== state.windowId) return;
		if (event.cancelled) return;

		this.dispatch({ type: 'SET_HIGHLIGHTED', words: highlightedWords });
		this.dispatch({ type: 'SEARCH_RESULTS_SET', value: searchResults });
		this.dispatch({ type: 'NOTE_UPDATE_ALL', notes, notesSource: source });

		if (useSelectedNoteId) {
			this.dispatch({
				type: 'NOTE_SELECT',
				id: state.selectedNoteIds && state.selectedNoteIds.length ? state.selectedNoteIds[0] : null,
				hash: noteHash,
			});
		} else {
			const lastSelectedNoteIds = stateUtils.lastSelectedNoteIds(state);
			const foundIds = lastSelectedNoteIds.filter(id => notes.some(n => n.id === id));
			const selectedNoteId = foundIds.length ? foundIds[0] : (notes.length ? notes[0].id : null);
			this.dispatch({ type: 'NOTE_SELECT', id: selectedNoteId });
		}
	}

	// Ported from BaseApplication.generalMiddleware() and the desktop app's.
	private async generalMiddleware(store: Store<AppState>, next: Dispatch, action: Action) {
		if ((action.type === 'SETTING_UPDATE_ONE' && action.key === 'locale') || action.type === 'SETTING_UPDATE_ALL') {
			setLocale(Setting.value('locale'));
			document.documentElement.setAttribute('lang', Setting.value('locale').replace(/_/g, '-'));
		}

		const previousState = store.getState() as State;
		const result = next(action);
		let refreshNotes = false;
		let doRefreshFolders: boolean | string = false;
		let refreshNotesUseSelectedNoteId = false;
		let refreshNotesHash = '';

		// eslint-disable-next-line @typescript-eslint/no-explicit-any -- reduxSharedMiddleware takes Joplin's heterogeneous actions
		await reduxSharedMiddleware(store as any, next, action as any, ((a: any) => { this.dispatch(a); }) as any);
		const newState = store.getState() as State;

		const activeNoteSourceChanged = action.type === 'NOTE_UPDATE_ONE' &&
			previousState.windowId !== defaultWindowId &&
			previousState.windowId === newState.windowId && (
			previousState.notesParentType !== newState.notesParentType ||
			previousState.selectedFolderId !== newState.selectedFolderId ||
			previousState.selectedSmartFilterId !== newState.selectedSmartFilterId ||
			previousState.selectedTagId !== newState.selectedTagId ||
			previousState.selectedSearchId !== newState.selectedSearchId
		);
		if (activeNoteSourceChanged) {
			Setting.setValue('activeFolderId', newState.selectedFolderId);
			Setting.setValue('notesParent', serializeNotesParent(getNotesParent(newState)));
			refreshNotes = true;
			refreshNotesUseSelectedNoteId = true;
		}

		// Keep the search index up to date (Joplin also schedules a sync here).
		if (['NOTE_UPDATE_ONE', 'NOTE_DELETE', 'FOLDER_UPDATE_ONE', 'FOLDER_DELETE'].includes(action.type)) {
			SearchEngine.instance().scheduleSyncTables();
		}

		if (action.type === 'FOLDER_UPDATE_ONE') doRefreshFolders = true;

		if (action.type === 'NOTE_UPDATE_ONE' && action.changedFields && action.changedFields.includes('deleted_time')) {
			doRefreshFolders = true;
		}

		if (action.type === 'HISTORY_BACKWARD' || action.type === 'HISTORY_FORWARD') {
			refreshNotes = true;
			refreshNotesUseSelectedNoteId = true;
		}

		if (['HISTORY_BACKWARD', 'HISTORY_FORWARD', 'FOLDER_SELECT', 'FOLDER_SELECT_ADD', 'FOLDER_SELECT_REMOVE', 'FOLDER_DELETE', 'FOLDER_AND_NOTE_SELECT'].includes(action.type) || (action.type === 'SEARCH_UPDATE' && newState.notesParentType === 'Folder')) {
			Setting.setValue('activeFolderId', newState.selectedFolderId);
			refreshNotes = true;
			if (action.type === 'FOLDER_AND_NOTE_SELECT') {
				refreshNotesUseSelectedNoteId = true;
				refreshNotesHash = action.hash;
			}
		}

		if (['HISTORY_BACKWARD', 'HISTORY_FORWARD', 'FOLDER_SELECT', 'TAG_SELECT', 'SMART_FILTER_SELECT', 'FOLDER_DELETE', 'FOLDER_AND_NOTE_SELECT'].includes(action.type) || (action.type === 'SEARCH_UPDATE' && newState.notesParentType === 'Folder')) {
			Setting.setValue('notesParent', serializeNotesParent(getNotesParent(newState)));
		}

		if (action.type === 'NOTE_IS_INSERTING_NOTES' && !action.value) refreshNotes = true;

		if (action.type === 'SETTING_UPDATE_ALL') refreshNotes = true;
		if (action.type === 'SETTING_UPDATE_ONE' && ['uncompletedTodosOnTop', 'showCompletedTodos'].includes(action.key)) refreshNotes = true;
		if (action.type === 'SETTING_UPDATE_ONE' && action.key.indexOf('notes.sortOrder') === 0) refreshNotes = true;

		if (action.type === 'SETTING_UPDATE_ONE' && action.key === 'locale') {
			refreshNotes = true;
			doRefreshFolders = 'now';
		}

		if (action.type === 'SMART_FILTER_SELECT') {
			refreshNotes = true;
			refreshNotesUseSelectedNoteId = shouldPreserveSelectedNoteOnSmartFilterSelect(newState, action.id);
		}

		if (['TAG_SELECT', 'TAG_DELETE', 'TAG_UPDATE_ONE', 'NOTE_TAG_REMOVE'].includes(action.type)) refreshNotes = true;
		if (action.type === 'SEARCH_SELECT' || action.type === 'SEARCH_DELETE') refreshNotes = true;

		if (action.type === 'NOTE_TAG_REMOVE' && newState.notesParentType === 'Tag' && newState.selectedTagId === action.item.id) {
			if (newState.notes.length === newState.selectedNoteIds.length) refreshNotesUseSelectedNoteId = true;
			refreshNotes = true;
		}

		if (refreshNotes) {
			await this.refreshNotes(newState, refreshNotesUseSelectedNoteId, refreshNotesHash);
		}

		if (action.type === 'NOTE_UPDATE_ONE') {
			if (!action.changedFields.length ||
				action.changedFields.includes('parent_id') ||
				action.changedFields.includes('encryption_applied') ||
				action.changedFields.includes('is_conflict')
			) {
				doRefreshFolders = true;
			}
		}

		if (action.type === 'NOTE_DELETE') doRefreshFolders = true;
		if (action.type === 'SETTING_UPDATE_ALL') doRefreshFolders = 'now';
		if (action.type === 'SETTING_UPDATE_ONE' && (
			action.key.indexOf('folders.sortOrder') === 0 ||
			action.key === 'showNoteCounts' ||
			action.key === 'showCompletedTodos')) {
			doRefreshFolders = 'now';
		}

		if (action.type === 'SETTING_UPDATE_ONE' && ['dateFormat', 'timeFormat', 'locale'].includes(action.key)) {
			this.applyDateFormats();
		}

		// Tags: Joplin refreshes them from its sync and note screens; the
		// browser version does it whenever tags or their notes change.
		if (['NOTE_TAG_REMOVE', 'TAG_DELETE', 'TAG_UPDATE_ONE', 'NOTE_DELETE'].includes(action.type) ||
			(action.type === 'NOTE_UPDATE_ONE' && action.changedFields?.includes('deleted_time'))) {
			this.dispatch({ type: 'TAG_UPDATE_ALL', items: await Tag.allWithNotes() });
		}

		if (doRefreshFolders) {
			if (doRefreshFolders === 'now') {
				await refreshFolders(store.dispatch, newState.selectedFolderId);
			} else {
				await scheduleRefreshFolders(store.dispatch, newState.selectedFolderId);
			}
		}

		// From the desktop app's middleware.
		if (['NOTE_VISIBLE_PANES_TOGGLE', 'NOTE_VISIBLE_PANES_SET'].includes(action.type)) {
			Setting.setValue('noteVisiblePanes', (newState as AppState).noteVisiblePanes);
		}
		if (action.type === 'FOLDER_AND_NOTE_SELECT') {
			await Folder.expandTree(newState.folders, action.folderId);
		}

		return result;
	}
}
