// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/plugins/WebviewController.
// There is no implementation: provide your own module with these exports to wire the UI up.
import ViewController, { EmitMessageEvent, PluginStore } from './ViewController';
import { MessageListenerCallback } from './Plugin';
import { ButtonSpec, DialogResult, ViewHandle } from './api/types';
export declare enum ContainerType {
    Panel = "panel",
    Dialog = "dialog",
    Editor = "editor"
}
export interface Options {
    containerType: ContainerType;
}
interface EditorUpdateEvent {
    noteId: string;
    newBody: string;
}
type EditorUpdateListener = (event: EditorUpdateEvent) => void;
interface SaveNoteEvent {
    noteId: string;
    body: string;
}
type OnSaveNoteCallback = (saveNoteEvent: SaveNoteEvent) => void;
export default class WebviewController extends ViewController {
    private baseDir_;
    private messageListener_;
    private updateListener_;
    private closeResponse_;
    private containerType_;
    private saveNoteListener_;
    constructor(handle: ViewHandle, pluginId: string, store: PluginStore, baseDir: string, containerType: ContainerType, parentWindowId: string | null);
    destroy(): void;
    get type(): string;
    get parentWindowId(): string;
    private setStoreProp;
    get html(): string;
    set html(html: string);
    get containerType(): ContainerType;
    addScript(path: string): Promise<void>;
    postMessage(message: unknown): void;
    emitMessage(event: EmitMessageEvent): Promise<unknown>;
    emitUpdate(event: EditorUpdateEvent): void;
    onMessage(callback: MessageListenerCallback): void;
    onUpdate(callback: EditorUpdateListener): void;
    get visible(): boolean;
    setOpen(show?: boolean): null | Promise<DialogResult | null>;
    hide(): Promise<void>;
    private showWithAppLayout;
    close(): void;
    closeWithResponse(result: DialogResult): void;
    get buttons(): ButtonSpec[];
    set buttons(buttons: ButtonSpec[]);
    get fitToContent(): boolean;
    set fitToContent(fitToContent: boolean);
    setEditorTypeId(id: string): void;
    setActive(active: boolean): void;
    get active(): boolean;
    requestSaveNote(event: SaveNoteEvent): Promise<void>;
    onNoteSaveRequested(listener: OnSaveNoteCallback): void;
}
export {};
