// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/reducer.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { State as PluginServiceState } from './services/plugins/reducer';
import { State as ShareServiceState } from './services/share/reducer';
import { Store } from 'redux';
import { ProfileConfig } from './services/profileConfig/types';
import { FolderEntity, NoteEntity, NoteTagEntity } from './services/database/types';
import { MasterKeyEntity } from './services/e2ee/types';
import type { ProgressReport } from './Synchronizer';
import type { SharedData } from './components/shared/note-screen-shared';
export interface SearchEntry {
    id: string;
    type_: number;
    title: string;
    query_pattern: string;
    query_type: number;
    parent_id?: string;
}
import { ComplexTerm, ProcessResultsRow } from './services/search/SearchEngine';
import { SettingsRecord } from './models/settings/types';
import { Toast } from './services/plugins/api/types';
interface StateLastSelectedNotesIds {
    Folder: Record<string, string[]>;
    Tag: Record<string, string[]>;
    Search: Record<string, string[]>;
}
interface StateClipperServer {
    startState: string;
    port: number;
}
export interface StateDecryptionWorker {
    state: string;
    itemIndex: number;
    itemCount: number;
    decryptedItemCounts: Record<string, number>;
    decryptedItemCount: number;
    skippedItemCount: number;
}
export interface StateResourceFetcher {
    toFetchCount: number;
    fetchingCount: number;
}
export interface StateLastDeletion {
    noteIds: string[];
    folderIds: string[];
    timestamp: number;
}
export interface NoteLockMigrationStatus {
    running: boolean;
    failed: number;
    skipped: number;
    awaitingDecryption: number;
}
export type HighlightedWord = ComplexTerm | string;
export interface WindowState {
    windowId: string;
    notes: NoteEntity[];
    noteSelectionEnabled?: boolean;
    notesSource: string;
    notesParentType: string;
    selectedNoteTags: NoteTagEntity[];
    searchQuery: string;
    selectedNoteIds: string[];
    selectedNoteHash: string;
    activeNoteIsUndecryptable: boolean;
    selectedFolderId: string;
    selectedFolderIds: string[];
    selectedTagId: string;
    selectedTagIds: string[];
    selectedSearchId: string;
    selectedItemType: string;
    selectedSmartFilterId: string;
    highlightedWords: HighlightedWord[];
    backwardHistoryNotes: NoteEntity[];
    forwardHistoryNotes: NoteEntity[];
    lastSelectedNotesIds: StateLastSelectedNotesIds;
    windowEditorNoteReloadTimeRequest: number;
}
export declare const defaultWindowId = "default";
export declare const defaultWindowState: WindowState;
export interface EditorNoteStatuses {
    [id: string]: string;
}
export interface State extends WindowState {
    backgroundWindows: Record<string, WindowState>;
    folders: FolderEntity[];
    tags: NoteTagEntity[];
    masterKeys: MasterKeyEntity[];
    notLoadedMasterKeys: string[];
    searches: SearchEntry[];
    showSideMenu: boolean;
    screens: Record<string, {
        screen: string;
        props?: Record<string, unknown>;
    }>;
    historyCanGoBack: boolean;
    syncStarted: boolean;
    syncPending: boolean;
    showQuitSyncDialog: boolean;
    syncReport: ProgressReport;
    searchResults: ProcessResultsRow[];
    settings: Partial<SettingsRecord>;
    sharedData: SharedData;
    appState: string;
    biometricsDone: boolean;
    hasDisabledSyncItems: boolean;
    plaintextUploadHeldBackItemIds: string[];
    hasDisabledEncryptionItems: boolean;
    customViewerCss: string;
    customChromeCssPaths: string[];
    collapsedFolderIds: string[];
    clipperServer: StateClipperServer;
    decryptionWorker: StateDecryptionWorker;
    resourceFetcher: StateResourceFetcher;
    pluginsLegacy: Record<string, unknown>;
    provisionalNoteIds: string[];
    editorNoteStatuses: EditorNoteStatuses;
    isInsertingNotes: boolean;
    hasEncryptedItems: boolean;
    noteLockSessionUnlocked: boolean;
    noteLockBulkChangeRunning: boolean;
    noteLockMigrationStatus: NoteLockMigrationStatus | null;
    needApiAuth: boolean;
    profileConfig: ProfileConfig;
    noteListRendererIds: string[];
    noteListLastSortTime: number;
    lastDeletion: StateLastDeletion;
    lastDeletionNotificationTime: number;
    mustUpgradeAppMessage: string;
    mustUpgradeAppMinVersion: string;
    mustAuthenticate: boolean;
    mustResolveE2eeEnabledConflict: boolean;
    mustFixPpk: boolean;
    toast: Toast | null;
    editorNoteReloadTimeRequest: number;
    allowSelectionInOtherFolders: boolean;
    noteHtmlToMarkdownDone: string;
    pluginService: PluginServiceState;
    shareService: ShareServiceState;
}
export declare const defaultState: State;
export declare function setStore(v: Store<any>): void;
export declare function store(): Store<any>;
export declare const MAX_HISTORY = 200;
declare class StateUtils {
    selectArrayShallow(props: {
        array: unknown[];
    }, cacheKey: string): any;
    oneNoteSelected(state: WindowState): boolean;
    notesOrder(stateSettings: Partial<SettingsRecord>): {
        by: string;
        dir: string;
    }[];
    foldersOrder(stateSettings: Partial<SettingsRecord>): {
        by: string;
        dir: string;
    }[];
    hasNotesBeingSaved(state: State): boolean;
    parentItem(state: WindowState): {
        type: string;
        id: any;
    };
    lastSelectedNoteIds(state: WindowState): string[];
    selectedNote(state: WindowState): NoteEntity;
    selectedNoteId(state: WindowState): string | null;
    activeWindowId(state: State): string;
    private allWindowIds;
    allWindowStates<T extends State>(state: T): T["backgroundWindows"][keyof T["backgroundWindows"]][];
    windowStateById<StateType extends State>(state: StateType, id: string): StateType["backgroundWindows"][keyof StateType["backgroundWindows"]];
    mainWindowState(state: State): WindowState;
    secondaryWindowStates(state: State): WindowState[];
    windowIdToSelectedNoteIds(state: State): Record<string, string[]>;
}
export declare const stateUtils: StateUtils;
export type NotesParentType = 'Folder' | 'Tag' | 'SmartFilter';
export interface NotesParent {
    type: NotesParentType;
    selectedItemId: string;
}
export declare const serializeNotesParent: (n: NotesParent) => string;
export declare const parseNotesParent: (s: string, activeFolderId: string) => NotesParent;
export declare const getNotesParent: (state: State) => NotesParent;
declare const reducer: any;
export default reducer;
