// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/plugins/PluginService.
// There is no implementation: provide your own module with these exports to wire the UI up.
import Plugin from './Plugin';
import BasePluginRunner from './BasePluginRunner';
import BaseService from '../BaseService';
import RepositoryApi from './RepositoryApi';
import { PluginManifest } from './utils/types';
import ViewController from './ViewController';
export interface Plugins {
    [key: string]: Plugin;
}
export interface SettingAndValue {
    [settingName: string]: string | number | boolean;
}
export interface DefaultPluginSettings {
    settings?: SettingAndValue;
    enabled?: boolean;
}
export interface DefaultPluginsInfo {
    [pluginId: string]: DefaultPluginSettings;
}
export interface PluginSetting {
    enabled: boolean;
    deleted: boolean;
    hasBeenUpdated: boolean;
}
export declare function defaultPluginSetting(): PluginSetting;
export interface PluginSettings {
    [pluginId: string]: PluginSetting;
}
export type SerializedPluginSettings = Record<string, Partial<PluginSetting>>;
interface PluginLoadOptions {
    devMode: boolean;
    builtIn: boolean;
}
export default class PluginService extends BaseService {
    private static instance_;
    static instance(): PluginService;
    private appVersion_;
    private store_;
    private platformImplementation_;
    private plugins_;
    private runner_;
    private startedPlugins_;
    private isSafeMode_;
    private pluginsChangeListeners_;
    private extractionStates_;
    initialize(appVersion: string, platformImplementation: any, runner: BasePluginRunner, store: any): void;
    get plugins(): Plugins;
    enabledPlugins(pluginSettings: PluginSettings): Plugins;
    isPluginLoaded(pluginId: string): boolean;
    get pluginIds(): string[];
    get isSafeMode(): boolean;
    get appVersion(): string;
    set isSafeMode(v: boolean);
    addLoadedPluginsChangeListener(listener: () => void): {
        remove: () => void;
    };
    private dispatchPluginsChangeListeners;
    private setPluginAt;
    private deletePluginAt;
    unloadPlugin(pluginId: string): Promise<void>;
    private deletePluginFiles;
    private extractionStatePath;
    private loadExtractionStates;
    private saveExtractionStates;
    pluginById(id: string): Plugin;
    safePluginNameById(id: string): string;
    viewControllerByViewId(id: string): ViewController | null;
    unserializePluginSettings(settings: SerializedPluginSettings): PluginSettings;
    serializePluginSettings(settings: PluginSettings): PluginSettings;
    pluginIdByContentScriptId(contentScriptId: string): string;
    private parsePluginJsBundle;
    loadPluginFromJsBundle(baseDir: string, jsBundleString: string, pluginIdIfNotSpecified?: string): Promise<Plugin>;
    loadPluginFromPackage(baseDir: string, path: string, manifestOnly?: boolean): Promise<Plugin>;
    private loadManifestToObject;
    loadPluginFromPath(path: string, manifestOnly?: boolean): Promise<Plugin>;
    private loadPlugin;
    private pluginEnabled;
    callStatsSummary(pluginId: string, duration: number): number[];
    loadAndRunPlugins(pluginDirOrPaths: string | string[], settings: PluginSettings, options?: PluginLoadOptions): Promise<void>;
    loadAndRunDevPlugins(settings: PluginSettings): Promise<void>;
    private get appType_();
    isBlocked(manifest: PluginManifest): boolean;
    isCompatible(manifest: PluginManifest): boolean;
    private validateManifest;
    describeIncompatibility(manifest: PluginManifest): string;
    get allPluginsStarted(): boolean;
    runPlugin(plugin: Plugin): Promise<void>;
    installPluginFromRepo(repoApi: RepositoryApi, pluginId: string): Promise<Plugin>;
    updatePluginFromRepo(repoApi: RepositoryApi, pluginId: string): Promise<Plugin>;
    installPlugin(jplPath: string, loadPlugin?: boolean): Promise<Plugin | null>;
    private pluginPath;
    uninstallPlugin(pluginId: string): Promise<void>;
    uninstallPlugins(settings: PluginSettings): Promise<PluginSettings>;
    clearUpdateState(settings: PluginSettings): PluginSettings;
    destroy(): Promise<void>;
    resetForTesting(): void;
}
export {};
