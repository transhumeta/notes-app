// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/plugins/Plugin.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { PluginManifest } from './utils/types';
import ViewController from './ViewController';
import { ViewHandle } from './utils/createViewHandle';
import { ContentScriptType } from './api/types';
export interface ContentScript {
    id: string;
    path: string;
}
type OnUnloadListener = () => void;
export type MessageListenerCallback = (message: unknown) => Promise<unknown>;
export type PluginDispatchCallback = (action: {
    type: string;
    [key: string]: unknown;
}) => void;
export default class Plugin {
    private baseDir_;
    private manifest_;
    private scriptText_;
    private viewControllers_;
    private contentScripts_;
    private dispatch_;
    private eventEmitter_;
    private devMode_;
    private builtIn_;
    private messageListener_;
    private contentScriptMessageListeners_;
    private dataDir_;
    private dataDirCreated_;
    private hasErrors_;
    private running_;
    private onUnloadListeners_;
    constructor(baseDir: string, manifest: PluginManifest, scriptText: string, dispatch: PluginDispatchCallback, dataDir: string);
    get id(): string;
    get devMode(): boolean;
    set devMode(v: boolean);
    get builtIn(): boolean;
    set builtIn(builtIn: boolean);
    get manifest(): PluginManifest;
    get scriptText(): string;
    get baseDir(): string;
    get running(): boolean;
    set running(running: boolean);
    get dataDir(): string;
    createAndGetDataDir(): Promise<string>;
    get viewCount(): number;
    get hasErrors(): boolean;
    set hasErrors(hasErrors: boolean);
    on(eventName: string, callback: (...args: unknown[]) => void): any;
    off(eventName: string, callback: (...args: unknown[]) => void): any;
    emit(eventName: string, event?: unknown): any;
    registerContentScript(type: ContentScriptType, id: string, path: string): Promise<void>;
    contentScriptsByType(type: ContentScriptType): ContentScript[];
    contentScriptById(id: string): ContentScript;
    addViewController(v: ViewController): void;
    removeViewController(v: ViewController): void;
    hasViewController(handle: ViewHandle): boolean;
    viewController(handle: ViewHandle): ViewController;
    deprecationNotice(goneInVersion: string, message: string, isError?: boolean): void;
    emitMessage(message: unknown): Promise<unknown>;
    onMessage(callback: MessageListenerCallback): void;
    onContentScriptMessage(id: string, callback: MessageListenerCallback): void;
    emitContentScriptMessage(id: string, message: unknown): Promise<unknown>;
    addOnUnloadListener(callback: OnUnloadListener): void;
    removeOnUnloadListener(callback: OnUnloadListener): void;
    onUnload(): void;
}
export {};
