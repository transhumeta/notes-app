// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/PluginManager.
// There is no implementation: provide your own module with these exports to wire the UI up.
import Logger from '@joplin/utils/Logger';
export interface PluginMenuItemDeclaration {
    id: string;
    name?: string;
    parent?: string;
    label?: string;
    accelerator?: () => string;
    screens?: string[];
    userData?: unknown;
}
export interface PluginMenuItem {
    id: string;
    name?: string;
    parent?: string;
    label?: string;
    accelerator?: string;
    screens?: string[];
    userData?: unknown;
    click: () => void;
}
export interface PluginManifest {
    name: string;
    menuItems: PluginMenuItemDeclaration[];
}
export interface PluginInstance {
    dispatch: (action: unknown) => void;
    onTrigger(event: {
        itemName?: string;
        userData: unknown;
    }): void;
}
export interface PluginClass {
    new (): PluginInstance;
    manifest: PluginManifest;
    Dialog?: unknown;
}
interface PluginState {
    dialogOpen?: boolean;
    userData?: unknown;
}
interface MenuItemTriggerEvent {
    pluginName: string;
    itemName?: string;
    userData: unknown;
}
export default class PluginManager {
    private plugins_;
    private logger_;
    private static instance_;
    dispatch_: Function;
    setLogger(l: Logger): void;
    logger(): Logger;
    static instance(): PluginManager;
    register(classes: PluginClass | PluginClass[]): void;
    pluginInstance_(name: string): PluginInstance;
    pluginClass_(name: string): PluginClass;
    onPluginMenuItemTrigger_(event: MenuItemTriggerEvent): void;
    pluginDialogToShow(pluginStates: Record<string, PluginState>): {
        Dialog: unknown;
        props: {
            userData: unknown;
            dispatch: (action: unknown) => any;
            plugin: PluginInstance;
        };
    };
    dialogProps_(name: string): {
        dispatch: (action: unknown) => any;
        plugin: PluginInstance;
    };
    menuItems(): PluginMenuItem[];
}
export {};
