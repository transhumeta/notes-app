// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/app-desktop/app.reducer.
// There is no implementation: provide your own module with these exports to wire the UI up.
// Modified for notes-app on 2026-11-30: AI-related declarations removed.
import { State, WindowState } from '@joplin/lib/reducer';
import { LayoutItem } from './gui/ResizableLayout/utils/types';
export interface AppStateRoute {
    type: string;
    routeName: string;
    props: Record<string, unknown>;
}
export declare enum AppStateDialogName {
    SyncWizard = "syncWizard",
    MasterPassword = "masterPassword"
}
export interface AppStateDialog {
    name: AppStateDialogName;
    props: Record<string, unknown>;
}
export interface NoteIdToScrollPercent {
    [noteId: string]: number;
}
export interface VisibleDialogs {
    [dialogKey: string]: boolean;
}
export interface AppWindowState extends WindowState {
    noteVisiblePanes: string[];
    editorCodeView: boolean;
    visibleDialogs: VisibleDialogs;
    dialogs: AppStateDialog[];
    devToolsVisible: boolean;
    watchedResources: Record<string, unknown>;
    whiteboardForceMarkdown: Record<string, boolean>;
    activeNoteIsWhiteboard: boolean;
    secondaryWindowLayout: LayoutItem | null;
}
interface BackgroundWindowStates {
    [windowId: string]: AppWindowState;
}
export interface AppState extends State, AppWindowState {
    backgroundWindows: BackgroundWindowStates;
    route: AppStateRoute;
    navHistory: AppStateRoute[];
    watchedNoteFiles: string[];
    focusedField: string;
    layoutMoveMode: boolean;
    startupPluginsLoaded: boolean;
    modalOverlayMessage: string | null;
    modalOverlayHasCloseButton: boolean;
    mainLayout: LayoutItem;
    isResettingLayout: boolean;
}
export declare const createAppDefaultWindowState: () => AppWindowState;
export declare function createAppDefaultState(resourceEditWatcherDefaultState: Partial<AppState>): AppState;
export default function (state: AppState, action: any): AppState;
export {};
