// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/plugins/utils/blockedVersions.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { PluginManifest } from './types';
export type BlockedPluginVersions = Record<string, string[]>;
export declare const isVersionBlocked: (blockedVersions: string[] | undefined, version: string) => boolean;
export declare const isValidBlockedVersionEntry: (entry: unknown) => boolean;
export declare const isRepoManifestBlocked: (manifest: PluginManifest) => boolean;
export declare const mergeBlockedVersions: (current: BlockedPluginVersions, fetched: BlockedPluginVersions) => {
    [x: string]: string[];
};
export declare const blockedVersionsFromManifests: (manifests: PluginManifest[]) => BlockedPluginVersions;
