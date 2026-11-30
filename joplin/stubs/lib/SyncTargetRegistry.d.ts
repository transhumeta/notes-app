// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/SyncTargetRegistry.
// There is no implementation: provide your own module with these exports to wire the UI up.
import type BaseSyncTarget from './BaseSyncTarget';
export interface SyncTargetInfo {
    id: number;
    name: string;
    label: string;
    supportsSelfHosted: boolean;
    supportsConfigCheck: boolean;
    supportsRecursiveLinkedNotes: boolean;
    supportsShare: boolean;
    description: string;
    classRef: typeof BaseSyncTarget;
}
export default class SyncTargetRegistry {
    private static reg_;
    private static get reg();
    static classById(syncTargetId: number): typeof BaseSyncTarget;
    static infoByName(name: string): SyncTargetInfo;
    static infoById(id: number): SyncTargetInfo;
    static addClass(SyncTargetClass: typeof BaseSyncTarget): void;
    static allIds(): number[];
    static nameToId(name: string): number;
    static idToMetadata(id: number): SyncTargetInfo;
    static idToName(id: number): string;
    static idAndLabelPlainObject(os: string, includeKeys?: string[] | null): Record<string, string>;
    static optionsOrder(): string[];
    static isJoplinServerOrCloud(id: number): boolean;
}
