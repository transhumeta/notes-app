// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/plugins/EditorPluginHandler.
// There is no implementation: provide your own module with these exports to wire the UI up.
import type PluginService from './PluginService';
export interface UpdateEvent {
    noteId: string;
    newBody: string;
}
interface EmitActivationCheckOptions {
    noteId: string;
    parentWindowId: string;
    noteIsLocked: boolean;
}
interface SaveNoteEvent {
    id: string;
    body: string;
}
export type OnSaveNoteCallback = (updatedNote: SaveNoteEvent) => void;
export default class {
    private pluginService_;
    private onSaveNote_;
    private viewUpdateAsyncQueue_;
    private lastNoteState_;
    private lastShownEditorViewIds_;
    private lastEditorPluginShown_;
    constructor(pluginService_: PluginService, onSaveNote_: OnSaveNoteCallback);
    emitUpdate(event: UpdateEvent, shownEditorViewIds: string[]): void;
    emitActivationCheck({ noteId, parentWindowId, noteIsLocked }: EmitActivationCheckOptions): Promise<void>;
    onEditorPluginShown(editorViewId: string): void;
    private scheduleSaveNote_;
}
export {};
