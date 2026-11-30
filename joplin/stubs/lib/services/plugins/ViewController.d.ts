// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/plugins/ViewController.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { Store } from 'redux';
import { ViewHandle } from './utils/createViewHandle';
export interface EmitMessageEvent {
    message: unknown;
}
export type PluginStore = Store<any>;
export default class ViewController {
    private handle_;
    private pluginId_;
    private store_;
    constructor(handle: ViewHandle, pluginId: string, store: PluginStore);
    protected get storeView(): any;
    protected get store(): PluginStore;
    get pluginId(): string;
    get key(): string;
    get handle(): ViewHandle;
    get type(): string;
    emitMessage(event: EmitMessageEvent): Promise<unknown>;
    postMessage(message: unknown): void;
}
