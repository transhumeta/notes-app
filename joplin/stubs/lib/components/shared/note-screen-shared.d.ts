// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/components/shared/note-screen-shared.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { FolderEntity, NoteEntity, ResourceEntity, ResourceLocalStateEntity } from '../../services/database/types';
import { NoteLockNoteEntity } from '../../services/noteLock/NoteLockNote';
import type { DecryptedNoteLockKey } from '../../services/noteLock/NoteLockKey';
export interface SharedResource {
    uri: string;
    mimeType: string;
    name: string;
}
export interface SharedData {
    title: string;
    text: string;
    resources: SharedResource[];
}
export interface Props {
    provisionalNoteIds: string[];
    noteId: string;
    folders: FolderEntity[];
    sharedData: SharedData | undefined;
    noteVisiblePanes: string[];
}
export interface AttachedResource {
    item: ResourceEntity;
    localState: ResourceLocalStateEntity;
}
export type AttachedResources = Record<string, AttachedResource>;
export interface SaveNoteOptions {
    autoTitle?: boolean;
    editorNoteReloadTimeRequest?: number;
    getEditorNoteReloadTimeRequest?: () => number;
}
export interface ScheduleSaveOptions {
    editorPluginSave?: boolean;
}
export interface BaseState {
    note: NoteLockNoteEntity;
    lastSavedNote: NoteLockNoteEntity;
    newAndNoTitleChangeNoteId: boolean;
    mode: string;
    folder: FolderEntity;
    isLoading: boolean;
    fromShare: boolean;
    noteResources: AttachedResources;
    readOnly: boolean;
    noteLastLoadTime: number;
    noteLockKey?: DecryptedNoteLockKey | null;
    noteLockUndecryptable?: boolean;
}
export interface AttachFileAsset {
    uri: string;
    type?: string;
    fileName?: string;
}
export interface BaseNoteScreenComponent<State extends BaseState = BaseState> {
    props: Props;
    state: State;
    setState(state: any): void;
    scheduleSave(currentState: State, options?: ScheduleSaveOptions): void;
    scheduleFocusUpdate(): void;
    attachFile(asset: AttachFileAsset, fileType: string | null): void;
    lastLoadedNoteId_?: string;
}
type ResourceHandler = (...args: any[]) => void | Promise<void>;
interface Shared {
    noteExists?: (noteId: string) => Promise<boolean>;
    handleNoteDeletedWhileEditing_?: (note: NoteEntity, noteLockKey?: DecryptedNoteLockKey | null) => Promise<NoteEntity>;
    saveNoteButton_press?: (comp: BaseNoteScreenComponent, state: BaseState, folderId: string, options: SaveNoteOptions) => Promise<void>;
    saveOneProperty?: (comp: BaseNoteScreenComponent, name: string, value: unknown) => void;
    noteComponent_change?: (comp: BaseNoteScreenComponent, propName: string, propValue: unknown, scheduleSaveOptions?: ScheduleSaveOptions) => void;
    clearResourceCache?: () => void;
    attachedResources?: (noteBody: string) => Promise<AttachedResources>;
    isModified?: (comp: BaseNoteScreenComponent) => boolean;
    initState?: (comp: BaseNoteScreenComponent) => Promise<void>;
    toggleIsTodo_onPress?: (comp: BaseNoteScreenComponent) => NoteEntity;
    toggleCheckboxRange?: (ipcMessage: string, noteBody: string) => {
        line: string;
        from: {
            line: number;
            ch: number;
        };
        to: {
            line: number;
            ch: number;
        };
    } | string;
    toggleCheckbox?: (ipcMessage: string, noteBody: string) => string;
    installResourceHandling?: (refreshResourceHandler: ResourceHandler) => void;
    uninstallResourceHandling?: (refreshResourceHandler: ResourceHandler) => void;
    reloadNote?: (comp: BaseNoteScreenComponent, useDefaultEditorState?: boolean) => Promise<NoteEntity>;
}
declare const shared: Shared;
export default shared;
