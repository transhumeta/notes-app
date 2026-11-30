// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/plugins/RepositoryApi.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { PluginManifest } from './utils/types';
import { AppType } from '../../models/Setting';
export declare enum InstallMode {
    Restricted = 0,
    Default = 1
}
export interface AppInfo {
    version: string;
    type: AppType;
}
export default class RepositoryApi {
    private baseUrl_;
    private tempDir_;
    private readonly installMode_;
    private readonly appType_;
    private readonly appVersion_;
    private release_;
    private manifests_;
    private githubApiUrl_;
    private contentBaseUrl_;
    private isUsingDefaultContentUrl_;
    private lastInitializedTime_;
    constructor(baseUrl: string, tempDir: string, appInfo: AppInfo, installMode: InstallMode);
    static ofDefaultJoplinRepo(tempDirPath: string, appInfo: AppInfo, installMode: InstallMode): RepositoryApi;
    initialize(): Promise<void>;
    initializeManifestsOnly(): Promise<void>;
    reinitialize(): Promise<void>;
    private loadManifests;
    get isUsingDefaultContentUrl(): boolean;
    private get githubApiUrl();
    get contentBaseUrl(): string;
    private loadRelease;
    private get isLocalRepo();
    private assetFileUrl;
    private repoFileUrl;
    private fetchText;
    private isBlockedByInstallMode;
    search(query: string): Promise<PluginManifest[]>;
    downloadPlugin(pluginId: string): Promise<string>;
    manifests(): Promise<PluginManifest[]>;
    canBeUpdatedPlugins(installedManifests: PluginManifest[]): Promise<string[]>;
    pluginCanBeUpdated(pluginId: string, installedVersion: string): Promise<boolean>;
}
