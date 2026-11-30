// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/models/settings/builtInMetadata.
// There is no implementation: provide your own module with these exports to wire the UI up.
// Modified for notes-app on 2026-11-30: AI-related declarations removed.
import type SettingType from '../Setting';
import { AppType, SettingItemSubType, SettingItemType, SettingStorage, SyncStartupOperation, SettingButtonStyle } from './types';
import type { PluginSettings } from '../../services/plugins/PluginService';
import type { BlockedPluginVersions } from '../../services/plugins/utils/blockedVersions';
import type { PublicPrivateKeyPair } from '../../services/e2ee/ppk/ppk';
import type { NoteLockKeyConflict } from '../../services/synchronizer/syncInfoUtils';
import { EmptyObject } from '@joplin/utils/types';
type VoiceTypingSettingSlice = Record<'buildFlag.voiceTypingEnabled', boolean>;
export declare enum CameraDirection {
    Back = 0,
    Front = 1
}
export declare enum ScrollbarSize {
    Small = 7,
    Medium = 12,
    Large = 24
}
type CachedPpk = EmptyObject | {
    timestamp: number;
    ppk: PublicPrivateKeyPair;
};
export declare enum SurveyProgress {
    NotStarted = 0,
    Started = 1,
    Dismissed = 2
}
declare const builtInMetadata: (Setting: typeof SettingType) => {
    clientId: {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    altInstanceId: {
        value: string;
        type: SettingItemType.String;
        public: false;
        appTypes: AppType.Desktop[];
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'editor.codeView': {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        section: string;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'sync.openSyncWizard': {
        value: boolean;
        type: SettingItemType.Button;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        hideLabel: true;
        section: string;
    };
    'sync.wizard.autoShowOnStartup': {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        appTypes: AppType.Mobile[];
        label: () => string;
        section: string;
    };
    'sync.target': {
        value: number;
        type: SettingItemType.Int;
        isEnum: true;
        public: true;
        section: string;
        label: () => string;
        description: (appType: AppType) => string;
        options: () => Record<string, string>;
        optionsOrder: () => string[];
        storage: SettingStorage.File;
    };
    'sync.upgradeState': {
        value: number;
        type: SettingItemType.Int;
        public: false;
    };
    'sync.startupOperation': {
        value: SyncStartupOperation;
        type: SettingItemType.Int;
        public: false;
    };
    'sync.lastPpkConsistencyCheck': {
        value: {
            valid: boolean;
            ppk: string;
        };
        type: SettingItemType.Object;
        public: false;
    };
    'sync.2.path': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        filter: (value: any) => string;
        public: true;
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
    };
    'sync.5.path': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        public: true;
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
    };
    'sync.5.username': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        public: true;
        label: () => string;
        storage: SettingStorage.File;
    };
    'sync.5.password': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        public: true;
        label: () => string;
        secure: true;
    };
    'sync.6.path': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        public: true;
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
    };
    'sync.6.username': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        public: true;
        label: () => string;
        storage: SettingStorage.File;
    };
    'sync.6.password': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        public: true;
        label: () => string;
        secure: true;
    };
    'sync.8.path': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        filter: (value: any) => string;
        public: true;
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
    };
    'sync.8.url': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        filter: (value: any) => any;
        public: true;
        label: () => string;
        storage: SettingStorage.File;
    };
    'sync.8.region': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        filter: (value: any) => any;
        public: true;
        label: () => string;
        storage: SettingStorage.File;
    };
    'sync.8.username': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        public: true;
        label: () => string;
        storage: SettingStorage.File;
    };
    'sync.8.password': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        public: true;
        label: () => string;
        secure: true;
    };
    'sync.8.forcePathStyle': {
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        show: (settings: any) => boolean;
        public: true;
        label: () => string;
        storage: SettingStorage.File;
    };
    'sync.9.path': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        public: true;
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
    };
    'sync.9.userContentPath': {
        value: string;
        type: SettingItemType.String;
        public: false;
        storage: SettingStorage.Database;
    };
    'sync.9.username': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        public: true;
        label: () => string;
        storage: SettingStorage.File;
    };
    'sync.9.password': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        public: true;
        label: () => string;
        secure: true;
    };
    'sync.11.path': {
        value: string;
        type: SettingItemType.String;
        section: string;
        show: (settings: any) => boolean;
        public: true;
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
    };
    'sync.11.userContentPath': {
        value: string;
        type: SettingItemType.String;
        public: false;
        storage: SettingStorage.Database;
    };
    'sync.11.id': {
        value: string;
        type: SettingItemType.String;
        public: false;
        storage: SettingStorage.Database;
    };
    'sync.11.userId': {
        value: string;
        type: SettingItemType.String;
        public: false;
        storage: SettingStorage.Database;
    };
    'sync.10.path': {
        value: string;
        type: SettingItemType.String;
        public: false;
        storage: SettingStorage.Database;
    };
    'sync.10.userContentPath': {
        value: string;
        type: SettingItemType.String;
        public: false;
        storage: SettingStorage.Database;
    };
    'sync.10.website': {
        value: string;
        type: SettingItemType.String;
        public: false;
        storage: SettingStorage.Database;
    };
    'sync.10.username': {
        value: string;
        type: SettingItemType.String;
        public: false;
        storage: SettingStorage.File;
    };
    'sync.10.password': {
        value: string;
        type: SettingItemType.String;
        public: false;
        secure: true;
    };
    'sync.10.pendingAuthId': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.10.inboxEmail': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.10.inboxId': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.10.canUseSharePermissions': {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
    };
    'sync.10.accountType': {
        value: number;
        type: SettingItemType.Int;
        public: false;
    };
    'sync.10.userEmail': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.10.connect': {
        value: null;
        type: SettingItemType.Button;
        buttonStyle: SettingButtonStyle.Highlighted;
        hideLabel: true;
        label: () => string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        show: (settings: any) => boolean;
        section: string;
    };
    'sync.5.syncTargets': {
        value: {};
        type: SettingItemType.Object;
        public: false;
    };
    'sync.resourceDownloadMode': {
        value: string;
        type: SettingItemType.String;
        section: string;
        public: true;
        advanced: true;
        isEnum: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
        description: () => string;
        options: () => {
            always: string;
            manual: string;
            auto: string;
        };
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'sync.3.auth': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.4.auth': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.7.auth': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.9.auth': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.10.auth': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.1.context': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.2.context': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.3.context': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.4.context': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.5.context': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.6.context': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.7.context': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.8.context': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.9.context': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.10.context': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.11.context': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.maxConcurrentConnections': {
        value: number;
        type: SettingItemType.Int;
        storage: SettingStorage.File;
        isGlobal: true;
        public: true;
        advanced: true;
        section: string;
        label: () => string;
        minimum: number;
        maximum: number;
        step: number;
    };
    activeFolderId: {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    notesParent: {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    richTextBannerDismissed: {
        value: boolean;
        type: SettingItemType.Bool;
        storage: SettingStorage.File;
        isGlobal: true;
        public: false;
    };
    'editor.pluginCompatibilityBannerDismissedFor': {
        value: string[];
        type: SettingItemType.Array;
        storage: SettingStorage.File;
        isGlobal: true;
        public: false;
    };
    firstStart: {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
    };
    locale: {
        value: string;
        type: SettingItemType.String;
        isEnum: true;
        public: true;
        label: () => string;
        options: () => any;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    dateFormat: {
        value: string;
        type: SettingItemType.String;
        isEnum: true;
        public: true;
        label: () => string;
        options: () => Record<string, string>;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    timeFormat: {
        value: string;
        type: SettingItemType.String;
        isEnum: true;
        public: true;
        label: () => string;
        options: () => Record<string, string>;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'ocr.enabled': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'ocr.pdfMode': {
        value: string;
        type: SettingItemType.String;
        isEnum: true;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
        options: () => {
            normal: string;
            accessible: string;
        };
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'ocr.handwrittenTextDriverEnabled': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
        advanced: true;
    };
    'ocr.languageDataPath': {
        value: string;
        type: SettingItemType.String;
        advanced: true;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'ocr.clearLanguageDataCache': {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        appTypes: AppType.Desktop[];
        storage: SettingStorage.Database;
    };
    'ocr.clearLanguageDataCacheButton': {
        value: null;
        type: SettingItemType.Button;
        advanced: true;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
    };
    'ocr.searchInExtractedContent': {
        value: boolean;
        type: SettingItemType.Bool;
        advanced: true;
        public: true;
        appTypes: AppType.Desktop[];
        storage: SettingStorage.Database;
        label: () => string;
    };
    theme: {
        value: number;
        type: SettingItemType.Int;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        show: (settings: any) => boolean;
        isEnum: true;
        label: () => string;
        section: string;
        options: () => Record<number, string>;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    themeAutoDetect: {
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        public: true;
        label: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    preferredLightTheme: {
        value: number;
        type: SettingItemType.Int;
        public: true;
        show: (settings: any) => any;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        isEnum: true;
        label: () => string;
        section: string;
        options: () => Record<number, string>;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    preferredDarkTheme: {
        value: number;
        type: SettingItemType.Int;
        public: true;
        show: (settings: any) => any;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        isEnum: true;
        label: () => string;
        section: string;
        options: () => Record<number, string>;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    notificationPermission: {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    showNoteCounts: {
        value: boolean;
        type: SettingItemType.Bool;
        storage: SettingStorage.File;
        isGlobal: true;
        public: false;
        advanced: true;
        appTypes: (AppType.Desktop | AppType.Cli)[];
        label: () => string;
    };
    layoutButtonSequence: {
        value: number;
        type: SettingItemType.Int;
        public: false;
        appTypes: AppType.Desktop[];
        isEnum: true;
        options: () => {
            [x: number]: string;
        };
        storage: SettingStorage.File;
        isGlobal: true;
    };
    uncompletedTodosOnTop: {
        value: boolean;
        type: SettingItemType.Bool;
        storage: SettingStorage.File;
        isGlobal: true;
        section: string;
        public: true;
        appTypes: AppType.Cli[];
        label: () => string;
    };
    showCompletedTodos: {
        value: boolean;
        type: SettingItemType.Bool;
        storage: SettingStorage.File;
        isGlobal: true;
        section: string;
        public: true;
        appTypes: AppType.Cli[];
        label: () => string;
    };
    'notes.sortOrder.field': {
        value: string;
        type: SettingItemType.String;
        section: string;
        isEnum: true;
        public: true;
        appTypes: AppType.Cli[];
        label: () => string;
        options: () => Record<string, string>;
        storage: SettingStorage.File;
        isGlobal: false;
    };
    'editor.autoMatchingBraces': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        section: string;
        appTypes: AppType.Desktop[];
        label: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'editor.autocompleteMarkup': {
        value: boolean;
        advanced: true;
        type: SettingItemType.Bool;
        public: true;
        section: string;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'editor.enableHtmlToMarkdownBanner': {
        value: boolean;
        advanced: true;
        type: SettingItemType.Bool;
        public: true;
        section: string;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'editor.pastePreserveColors': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        section: string;
        appTypes: AppType.Desktop[];
        label: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'editor.enableTextPatterns': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        section: string;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'editor.toolbarButtons': {
        value: string[];
        public: false;
        type: SettingItemType.Array;
        storage: SettingStorage.File;
        isGlobal: true;
        appTypes: AppType.Mobile[];
        label: () => string;
    };
    'editor.tabMovesFocus': {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        section: string;
        appTypes: AppType.Desktop[];
        label: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'notes.columns': {
        value: import("../../services/plugins/api/noteListType").NoteListColumns;
        public: false;
        type: SettingItemType.Array;
        storage: SettingStorage.File;
        isGlobal: false;
    };
    'notes.sortOrder.reverse': {
        value: boolean;
        type: SettingItemType.Bool;
        storage: SettingStorage.File;
        isGlobal: false;
        section: string;
        public: true;
        label: () => string;
        appTypes: AppType.Cli[];
    };
    'notes.sortOrder.buttonsVisible': {
        value: boolean;
        type: SettingItemType.Bool;
        storage: SettingStorage.File;
        section: string;
        public: true;
        label: () => string;
        appTypes: AppType.Desktop[];
        isGlobal: true;
    };
    'notes.perFieldReversalEnabled': {
        value: boolean;
        type: SettingItemType.Bool;
        storage: SettingStorage.File;
        section: string;
        public: false;
        appTypes: AppType[];
    };
    'notes.perFieldReverse': {
        value: {
            user_updated_time: boolean;
            user_created_time: boolean;
            title: boolean;
            order: boolean;
        };
        type: SettingItemType.Object;
        storage: SettingStorage.File;
        section: string;
        public: false;
        appTypes: AppType[];
    };
    'notes.perFolderSortOrderEnabled': {
        value: boolean;
        type: SettingItemType.Bool;
        storage: SettingStorage.File;
        section: string;
        public: false;
        appTypes: AppType[];
    };
    'notes.perFolderSortOrders': {
        value: Record<string, string | boolean>;
        type: SettingItemType.Object;
        storage: SettingStorage.File;
        section: string;
        public: false;
        appTypes: AppType[];
    };
    'notes.sharedSortOrder': {
        value: Record<string, unknown>;
        type: SettingItemType.Object;
        section: string;
        public: false;
        appTypes: AppType[];
    };
    'folders.sortOrder.field': {
        value: string;
        type: SettingItemType.String;
        isEnum: true;
        public: true;
        appTypes: (AppType.Mobile | AppType.Cli)[];
        section: string;
        label: () => string;
        options: () => Record<string, string>;
        storage: SettingStorage.File;
    };
    'folders.sortOrder.reverse': {
        value: boolean;
        type: SettingItemType.Bool;
        storage: SettingStorage.File;
        isGlobal: true;
        public: true;
        section: string;
        label: () => string;
        appTypes: (AppType.Mobile | AppType.Cli)[];
    };
    trackLocation: {
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        storage: SettingStorage.File;
        isGlobal: true;
        public: true;
        label: () => string;
    };
    'editor.usePlainText': {
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: AppType.Mobile[];
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'editor.mobile.spellcheckEnabled': {
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: AppType.Mobile[];
        label: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'editor.mobile.toolbarEnabled': {
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: AppType.Mobile[];
        label: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    newTodoFocus: {
        value: string;
        type: SettingItemType.String;
        section: string;
        isEnum: true;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        options: () => {
            title: string;
            body: string;
        };
        storage: SettingStorage.File;
        isGlobal: true;
    };
    newNoteFocus: {
        value: string;
        type: SettingItemType.String;
        section: string;
        isEnum: true;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        options: () => {
            title: string;
            body: string;
        };
        storage: SettingStorage.File;
        isGlobal: true;
    };
    imageResizing: {
        value: string;
        type: SettingItemType.String;
        section: string;
        isEnum: true;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
        description: () => string;
        options: () => {
            alwaysAsk: string;
            alwaysResize: string;
            neverResize: string;
        };
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'notes.listRendererId': {
        value: string;
        type: SettingItemType.String;
        public: false;
        appTypes: AppType.Desktop[];
        storage: SettingStorage.File;
        isGlobal: false;
    };
    'notes.showCheckboxCompletionChart': {
        value: boolean;
        type: SettingItemType.Bool;
        storage: SettingStorage.File;
        section: string;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        isGlobal: true;
    };
    'plugins.states': {
        value: PluginSettings;
        type: SettingItemType.Object;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        needRestart: true;
        autoSave: true;
    };
    'plugins.blockedVersions': {
        value: BlockedPluginVersions;
        type: SettingItemType.Object;
        public: false;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
    };
    'plugins.blockedRestartNotice': {
        value: string[];
        type: SettingItemType.Array;
        public: false;
        appTypes: AppType.Desktop[];
    };
    'plugins.enableWebviewDebugging': {
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: AppType.Mobile[];
        show: (settings: any) => any;
        needRestart: true;
        advanced: true;
        label: () => string;
        description: () => string;
    };
    'plugins.pluginSupportEnabled': {
        value: boolean;
        public: true;
        autoSave: true;
        section: string;
        advanced: true;
        type: SettingItemType.Bool;
        appTypes: AppType.Mobile[];
        label: () => string;
        show: (settings: any) => any;
    };
    'plugins.devPluginPaths': {
        value: string;
        type: SettingItemType.String;
        section: string;
        public: true;
        advanced: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        show: (settings: any) => boolean;
        label: () => string;
        description: () => "The path to a plugin's development directory. When the plugin is rebuilt, Joplin reloads the plugin automatically." | "You may add multiple plugin paths, each separated by a comma. You will need to restart the application for the changes to take effect.";
        storage: SettingStorage.File;
    };
    'plugins.shownEditorViewIds': {
        value: string[];
        type: SettingItemType.Array;
        public: false;
    };
    'markdown.softbreaks': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
    };
    'markdown.typographer': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
    };
    'markdown.plugin.softbreaks': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.typographer': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.linkify': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.katex': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.fountain': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.mermaid': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.abc': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.audioPlayer': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.videoPlayer': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.pdfViewer': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
    };
    'markdown.plugin.mark': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.footnote': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.toc': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.sub': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.sup': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.deflist': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.abbr': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.emoji': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.insert': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.multitable': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
    };
    'markdown.plugin.externalEmbed': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
    };
    'renderer.fileUrls': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
    };
    'markdown.plugin.abc.options': {
        storage: SettingStorage.File;
        isGlobal: true;
        value: string;
        type: SettingItemType.String;
        section: string;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
        description: () => string;
    };
    showTrayIcon: {
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    showMenuBar: {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        appTypes: AppType.Desktop[];
    };
    startMinimized: {
        value: boolean;
        type: SettingItemType.Bool;
        storage: SettingStorage.File;
        isGlobal: true;
        section: string;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        show: (settings: any) => boolean;
    };
    globalHotkey: {
        value: string;
        type: SettingItemType.String;
        section: string;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
        autoSave: true;
        show: () => boolean;
    };
    collapsedFolderIds: {
        value: string[];
        type: SettingItemType.Array;
        public: false;
    };
    'keychain.supported': {
        value: number;
        type: SettingItemType.Int;
        public: false;
    };
    'keychain.lastAvailableDrivers': {
        value: string[];
        type: SettingItemType.Array;
        public: false;
    };
    'db.ftsEnabled': {
        value: number;
        type: SettingItemType.Int;
        public: false;
    };
    'db.fuzzySearchEnabled': {
        value: number;
        type: SettingItemType.Int;
        public: false;
    };
    'encryption.enabled': {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
    };
    'encryption.activeMasterKeyId': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'encryption.passwordCache': {
        value: Record<string, string>;
        type: SettingItemType.Object;
        public: false;
        secure: true;
    };
    'encryption.masterPassword': {
        value: string;
        type: SettingItemType.String;
        public: false;
        secure: true;
    };
    'encryption.shouldReencrypt': {
        value: number;
        type: SettingItemType.Int;
        public: false;
    };
    'encryption.cachedPpk': {
        value: CachedPpk;
        type: SettingItemType.Object;
        public: false;
    };
    'encryption.allowUnencryptedUploads': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        storage: SettingStorage.File;
        section: string;
        label: () => string;
        description: () => string;
        show: (settings: any) => boolean;
    };
    'sync.userId': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'style.zoom': {
        value: number;
        type: SettingItemType.Int;
        public: false;
        storage: SettingStorage.File;
        isGlobal: true;
        appTypes: AppType.Desktop[];
        section: string;
        label: () => string;
        minimum: number;
        maximum: number;
        step: number;
    };
    'style.viewer.fontSize': {
        value: number;
        type: SettingItemType.Int;
        public: true;
        storage: SettingStorage.File;
        isGlobal: true;
        appTypes: AppType.Mobile[];
        section: string;
        label: () => string;
        minimum: number;
        maximum: number;
        step: number;
    };
    'style.editor.fontSize': {
        value: number;
        type: SettingItemType.Int;
        public: true;
        storage: SettingStorage.File;
        isGlobal: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        section: string;
        label: () => string;
        minimum: number;
        maximum: number;
        step: number;
    };
    'style.editor.fontFamily': {
        value: number;
        type: SettingItemType.String;
        isEnum: true;
        public: true;
        label: () => string;
        appTypes: AppType.Mobile[];
        section: string;
        options: () => {
            [x: number]: string;
        };
        storage: SettingStorage.File;
        isGlobal: true;
        description?: undefined;
        subType?: undefined;
    } | {
        value: string;
        type: SettingItemType.String;
        public: true;
        appTypes: AppType.Desktop[];
        section: string;
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
        subType: SettingItemSubType;
        isEnum?: undefined;
        options?: undefined;
    };
    'editor.mobile.defaultEditState': {
        value: string;
        type: SettingItemType.String;
        isEnum: true;
        section: string;
        public: true;
        appTypes: AppType.Mobile[];
        label: () => string;
        options: () => {
            view: string;
            edit: string;
            last: string;
        };
        storage: SettingStorage.File;
    };
    'style.editor.monospaceFontFamily': {
        value: string;
        type: SettingItemType.String;
        public: true;
        appTypes: AppType.Desktop[];
        section: string;
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
        subType: SettingItemSubType;
    };
    'style.viewer.fontFamily': {
        value: string;
        type: SettingItemType.String;
        public: true;
        appTypes: AppType.Desktop[];
        section: string;
        label: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
        subType: SettingItemSubType;
    };
    'style.editor.contentMaxWidth': {
        value: number;
        type: SettingItemType.Int;
        public: true;
        storage: SettingStorage.File;
        isGlobal: true;
        appTypes: AppType.Desktop[];
        section: string;
        label: () => string;
        description: () => string;
    };
    'style.scrollbarSize': {
        value: ScrollbarSize;
        type: SettingItemType.String;
        public: true;
        section: string;
        appTypes: AppType.Desktop[];
        isEnum: true;
        options: () => {
            7: string;
            12: string;
            24: string;
        };
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'ui.layout': {
        value: {};
        type: SettingItemType.Object;
        storage: SettingStorage.File;
        isGlobal: false;
        public: false;
        appTypes: AppType.Desktop[];
    };
    'ui.lastSelectedPluginPanel': {
        value: string;
        type: SettingItemType.String;
        public: false;
        description: () => string;
        storage: SettingStorage.Database;
        appTypes: AppType.Mobile[];
    };
    'style.customCss.renderedMarkdown': {
        value: string | null;
        onClick: () => void;
        type: SettingItemType.Button;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        section: string;
        advanced: true;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'style.customCss.joplinApp': {
        value: string;
        onClick: () => void;
        type: SettingItemType.Button;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        section: string;
        advanced: true;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'sync.clearLocalSyncStateButton': {
        value: null;
        type: SettingItemType.Button;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        section: string;
        advanced: true;
        description: () => string;
    };
    'sync.clearLocalDataButton': {
        value: null;
        type: SettingItemType.Button;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        section: string;
        advanced: true;
        description: () => string;
    };
    autoUpdateEnabled: {
        value: boolean;
        type: SettingItemType.Bool;
        storage: SettingStorage.File;
        isGlobal: true;
        section: string;
        public: boolean;
        appTypes: AppType.Desktop[];
        label: () => string;
    };
    'autoUpdate.includePreReleases': {
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        storage: SettingStorage.File;
        isGlobal: true;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
    };
    autoUploadCrashDumps: {
        value: boolean;
        section: string;
        type: SettingItemType.Bool;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
        isGlobal: true;
        storage: SettingStorage.File;
    };
    'clipperServer.autoStart': {
        value: boolean;
        type: SettingItemType.Bool;
        storage: SettingStorage.File;
        isGlobal: true;
        public: false;
    };
    'sync.interval': {
        value: number;
        type: SettingItemType.Int;
        section: string;
        isEnum: true;
        public: true;
        label: () => string;
        options: () => {
            0: string;
            300: any;
            600: any;
            1800: any;
            3600: any;
            43200: any;
            86400: any;
        };
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'sync.mobileWifiOnly': {
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        label: () => string;
        storage: SettingStorage.File;
        appTypes: AppType.Mobile[];
        isGlobal: true;
    };
    noteVisiblePanes: {
        value: string[];
        type: SettingItemType.Array;
        storage: SettingStorage.File;
        isGlobal: true;
        public: false;
        appTypes: AppType.Desktop[];
    };
    tagHeaderIsExpanded: {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        appTypes: AppType.Desktop[];
    };
    folderHeaderIsExpanded: {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        appTypes: AppType.Desktop[];
    };
    syncReportIsVisible: {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        appTypes: AppType.Desktop[];
    };
    editor: {
        value: string;
        type: SettingItemType.String;
        subType: string;
        storage: SettingStorage.File;
        isGlobal: true;
        public: true;
        appTypes: (AppType.Desktop | AppType.Cli)[];
        label: () => string;
        description: () => string;
    };
    'export.pdfPageSize': {
        value: string;
        type: SettingItemType.String;
        advanced: true;
        storage: SettingStorage.File;
        isGlobal: true;
        isEnum: true;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        options: () => {
            A4: string;
            Letter: string;
            A3: string;
            A5: string;
            Tabloid: string;
            Legal: string;
        };
    };
    'export.pdfPageOrientation': {
        value: string;
        type: SettingItemType.String;
        storage: SettingStorage.File;
        isGlobal: true;
        advanced: true;
        isEnum: true;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        options: () => {
            portrait: string;
            landscape: string;
        };
    };
    useCustomPdfViewer: {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        advanced: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'editor.keyboardMode': {
        value: string;
        type: SettingItemType.String;
        public: true;
        section: string;
        appTypes: AppType.Desktop[];
        isEnum: true;
        advanced: true;
        label: () => string;
        options: () => Record<string, string>;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'editor.spellcheckBeta': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        section: string;
        appTypes: AppType.Desktop[];
        label: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'editor.inlineRendering': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
        description: () => string;
        section: string;
        storage: SettingStorage.File;
    };
    'editor.tableEditing': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
        description: () => string;
        section: string;
        storage: SettingStorage.File;
    };
    'editor.imageRendering': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
        description: () => string;
        section: string;
        storage: SettingStorage.File;
    };
    'editor.highlightActiveLine': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        section: string;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        label: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'imageeditor.jsdrawToolbar': {
        value: string;
        type: SettingItemType.String;
        public: false;
        appTypes: AppType.Mobile[];
        label: () => string;
        storage: SettingStorage.File;
    };
    'imageeditor.imageTemplate': {
        value: string;
        type: SettingItemType.String;
        public: false;
        appTypes: AppType.Mobile[];
        label: () => string;
        storage: SettingStorage.File;
    };
    'editor.beta': {
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: false;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'editor.legacyMarkdown': {
        advanced: true;
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'editor.migration': {
        public: false;
        value: number;
        type: SettingItemType.Int;
    };
    'linking.extraAllowedExtensions': {
        value: string[];
        type: SettingItemType.Array;
        public: false;
        appTypes: AppType.Desktop[];
        label: () => string;
        storage: SettingStorage.File;
    };
    'net.customCertificates': {
        value: string;
        type: SettingItemType.String;
        section: string;
        advanced: true;
        show: (settings: any) => boolean;
        public: true;
        appTypes: (AppType.Desktop | AppType.Cli)[];
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
    };
    'net.ignoreTlsErrors': {
        value: boolean;
        type: SettingItemType.Bool;
        advanced: true;
        section: string;
        show: (settings: any) => boolean;
        public: true;
        label: () => string;
        storage: SettingStorage.File;
    };
    'net.proxyEnabled': {
        value: boolean;
        type: SettingItemType.Bool;
        advanced: true;
        section: string;
        isGlobal: true;
        public: true;
        label: () => string;
        storage: SettingStorage.File;
    };
    'net.proxyUrl': {
        value: string;
        type: SettingItemType.String;
        advanced: true;
        section: string;
        isGlobal: true;
        public: true;
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
    };
    'net.proxyTimeout': {
        value: number;
        type: SettingItemType.Int;
        maximum: number;
        advanced: true;
        section: string;
        isGlobal: true;
        public: true;
        label: () => string;
        storage: SettingStorage.File;
    };
    'sync.wipeOutFailSafe': {
        value: boolean;
        type: SettingItemType.Bool;
        advanced: true;
        public: true;
        section: string;
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
    };
    'api.token': {
        value: string | null;
        type: SettingItemType.String;
        public: false;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'api.port': {
        value: number | null;
        type: SettingItemType.Int;
        storage: SettingStorage.File;
        isGlobal: true;
        public: true;
        appTypes: AppType.Cli[];
        description: () => string;
    };
    'resourceService.lastProcessedChangeId': {
        value: number;
        type: SettingItemType.Int;
        public: false;
    };
    'searchEngine.lastProcessedChangeId': {
        value: number;
        type: SettingItemType.Int;
        public: false;
    };
    'revisionService.lastProcessedChangeId': {
        value: number;
        type: SettingItemType.Int;
        public: false;
    };
    'searchEngine.initialIndexingDone': {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
    };
    'searchEngine.lastProcessedResource': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'revisionService.enabled': {
        section: string;
        storage: SettingStorage.File;
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        label: () => string;
    };
    'revisionService.ttlDays': {
        section: string;
        value: number;
        type: SettingItemType.Int;
        public: true;
        minimum: number;
        maximum: number;
        step: number;
        unitLabel: (value?: number) => any;
        label: () => string;
        storage: SettingStorage.File;
    };
    'revisionService.intervalBetweenRevisions': {
        section: string;
        value: number;
        type: SettingItemType.Int;
        public: false;
    };
    'revisionService.oldNoteInterval': {
        section: string;
        value: number;
        type: SettingItemType.Int;
        public: false;
    };
    'welcome.wasBuilt': {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
    };
    'welcome.enabled': {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
    };
    'camera.type': {
        value: CameraDirection;
        type: SettingItemType.Int;
        public: false;
        appTypes: AppType.Mobile[];
    };
    'camera.ratio': {
        value: string;
        type: SettingItemType.String;
        public: false;
        appTypes: AppType.Mobile[];
    };
    'spellChecker.enabled': {
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        isGlobal: true;
        storage: SettingStorage.File;
        public: false;
    };
    'spellChecker.language': {
        value: string;
        type: SettingItemType.String;
        section: string;
        isGlobal: true;
        storage: SettingStorage.File;
        public: false;
    };
    'spellChecker.languages': {
        value: string[];
        type: SettingItemType.Array;
        section: string;
        isGlobal: true;
        storage: SettingStorage.File;
        public: false;
    };
    windowContentZoomFactor: {
        value: number;
        type: SettingItemType.Int;
        public: false;
        appTypes: AppType.Desktop[];
        minimum: number;
        maximum: number;
        step: number;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'layout.folderList.factor': {
        value: number;
        type: SettingItemType.Int;
        section: string;
        public: true;
        appTypes: AppType.Cli[];
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'layout.noteList.factor': {
        value: number;
        type: SettingItemType.Int;
        section: string;
        public: true;
        appTypes: AppType.Cli[];
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'layout.note.factor': {
        value: number;
        type: SettingItemType.Int;
        section: string;
        public: true;
        appTypes: AppType.Cli[];
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    syncInfoCache: {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.lastLocalSyncInfo': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.lastRemoteSyncInfo': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'sync.lastRemoteSyncInfo.target': {
        value: number;
        type: SettingItemType.Int;
        public: false;
    };
    isSafeMode: {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        appTypes: AppType.Desktop[];
        storage: SettingStorage.Database;
    };
    lastSettingDefaultMigration: {
        value: number;
        type: SettingItemType.Int;
        public: false;
    };
    lastSettingGlobalMigration: {
        value: number;
        type: SettingItemType.Int;
        public: false;
    };
    wasClosedSuccessfully: {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
    };
    installedDefaultPlugins: {
        value: string[];
        type: SettingItemType.Array;
        public: false;
        storage: SettingStorage.Database;
    };
    'security.biometricsEnabled': {
        value: boolean;
        type: SettingItemType.Bool;
        label: () => string;
        description: () => string;
        show: () => boolean;
        public: true;
        appTypes: AppType.Mobile[];
    };
    'security.biometricsSupportedSensors': {
        value: string;
        type: SettingItemType.String;
        public: false;
        appTypes: AppType.Mobile[];
    };
    'security.biometricsInitialPromptDone': {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        appTypes: AppType.Mobile[];
    };
    'featureFlag.noteLock': {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        storage: SettingStorage.File;
    };
    'sync.autoMergeConflicts': {
        value: boolean;
        type: SettingItemType.Bool;
        section: string;
        public: true;
        label: () => string;
        description: () => string;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'noteLock.lockOnNoteSwitch': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
        section: string;
        label: () => string;
        show: (settings: any) => boolean;
        storage: SettingStorage.File;
    };
    'noteLock.passwordReset': {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
    };
    'noteLock.keyIdToReset': {
        value: string;
        type: SettingItemType.String;
        public: false;
    };
    'noteLock.conflictNoteLockKey': {
        value: Partial<NoteLockKeyConflict>;
        type: SettingItemType.Object;
        public: false;
    };
    'featureFlag.autoUpdaterServiceEnabled': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        storage: SettingStorage.File;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
        show: () => boolean;
        section: string;
        isGlobal: true;
    };
    'featureFlag.linuxKeychain': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        storage: SettingStorage.File;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
        show: () => boolean;
        section: string;
        isGlobal: true;
        advanced: true;
    };
    'featureFlag.conflictResolution': {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        storage: SettingStorage.File;
        isGlobal: true;
    };
    'featureFlag.richText.useStrictContentSecurityPolicy': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        storage: SettingStorage.File;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
        section: string;
        isGlobal: true;
    };
    'featureFlag.plugins.isolatePluginWebViews': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        storage: SettingStorage.File;
        appTypes: AppType.Desktop[];
        label: () => string;
        description: () => string;
        section: string;
        isGlobal: true;
    };
    'buildFlag.voiceTypingEnabled': {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        appTypes: AppType.Mobile[];
        label: () => string;
    };
    'buildFlag.ui.disableSmallScreenIncompatibleFeatures': {
        value: boolean;
        type: SettingItemType.Bool;
        public: false;
        appTypes: AppType.Mobile[];
        label: () => string;
    };
    'survey.webClientEval2025.progress': {
        value: SurveyProgress;
        type: SettingItemType.Int;
        public: false;
        isEnum: true;
        storage: SettingStorage.File;
        options: () => {
            0: string;
            1: string;
            2: string;
        };
        label: () => string;
        isGlobal: true;
    };
    'sync.allowUnsupportedProviders': {
        value: number;
        type: SettingItemType.Int;
        public: false;
    };
    'sync.shareCache': {
        value: string | null;
        type: SettingItemType.String;
        public: false;
    };
    voiceTypingBaseUrl: {
        value: string;
        type: SettingItemType.String;
        public: true;
        appTypes: AppType.Mobile[];
        description: () => string;
        label: () => string;
        show: (settings: VoiceTypingSettingSlice) => boolean;
        section: string;
    };
    'voiceTyping.preferredProvider': {
        value: string;
        type: SettingItemType.String;
        public: false;
        appTypes: AppType.Mobile[];
        label: () => string;
        isEnum: true;
        show: (settings: VoiceTypingSettingSlice) => boolean;
        section: string;
        options: () => {
            vosk: string;
            'whisper-tiny': string;
        };
    };
    'voiceTyping.glossary': {
        value: string;
        type: SettingItemType.String;
        public: true;
        appTypes: AppType.Mobile[];
        label: () => string;
        description: () => string;
        show: (settings: VoiceTypingSettingSlice) => boolean;
        section: string;
    };
    'scanner.titleTemplate': {
        value: string;
        type: SettingItemType.String;
        public: true;
        appTypes: AppType.Mobile[];
        label: () => string;
        description: () => string;
        section: string;
    };
    'scanner.requestTranscription': {
        value: boolean;
        type: SettingItemType.Bool;
        label: () => string;
        public: false;
        appTypes: AppType.Mobile[];
    };
    'trash.autoDeletionEnabled': {
        value: boolean;
        type: SettingItemType.Bool;
        public: true;
        label: () => string;
        storage: SettingStorage.File;
        isGlobal: false;
    };
    'trash.ttlDays': {
        value: number;
        type: SettingItemType.Int;
        public: true;
        minimum: number;
        maximum: number;
        step: number;
        unitLabel: (value?: number) => any;
        show: (settings: any) => boolean;
        label: () => string;
        storage: SettingStorage.File;
        isGlobal: false;
    };
    'notes.showNoteLinkIcon': {
        value: boolean;
        type: SettingItemType.Bool;
        storage: SettingStorage.File;
        section: string;
        public: true;
        isGlobal: true;
        label: () => string;
        appTypes: (AppType.Desktop | AppType.Mobile)[];
    };
};
export type BuiltInMetadataKeys = keyof ReturnType<typeof builtInMetadata>;
export type BuiltInMetadataValues = {
    [key in BuiltInMetadataKeys]: ReturnType<typeof builtInMetadata>[key]['value'];
};
export default builtInMetadata;
