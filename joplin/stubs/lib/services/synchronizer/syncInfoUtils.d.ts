// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/synchronizer/syncInfoUtils.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { FileApi } from '../../file-api';
import JoplinDatabase from '../../JoplinDatabase';
import { State } from '../../reducer';
import { PublicPrivateKeyPair } from '../e2ee/ppk/ppk';
import { MasterKeyEntity } from '../e2ee/types';
export interface SyncInfoValueBoolean {
    value: boolean;
    updatedTime: number;
}
export interface SyncInfoValueString {
    value: string;
    updatedTime: number;
}
export interface SyncInfoValueInt {
    value: number;
    updatedTime: number;
}
export interface SyncInfoValuePublicPrivateKeyPair {
    value: PublicPrivateKeyPair;
    updatedTime: number;
}
export interface NoteLockKeyConflict {
    noteLockKey: MasterKeyEntity;
    syncMigrationId: string;
}
export declare const setAppMinVersion: (v: string) => {
    reset: () => void;
};
export declare function onRevisionServiceSettingsChanged(key: string, value: unknown): void;
export declare function migrateLocalSyncInfo(db: JoplinDatabase): Promise<void>;
export declare function uploadSyncInfo(api: FileApi, syncInfo: SyncInfo): Promise<void>;
export declare function fetchSyncInfo(api: FileApi): Promise<SyncInfo>;
export declare function checkSyncTargetIsValid(api: FileApi): Promise<void>;
export declare function saveLocalSyncInfo(syncInfo: SyncInfo): void;
export declare function localSyncInfo(): SyncInfo;
export declare function localSyncInfoFromState(state: State): SyncInfo;
export declare const localSyncInfoSelector: any;
export interface MergeSyncInfosOptions {
    s1: SyncInfo;
    s2: SyncInfo;
    lastS1: SyncInfo | undefined;
    lastS2: SyncInfo | undefined;
    resetPropagates?: boolean;
    hasLocalLockedNotes?: boolean;
}
export declare function mergeSyncInfos(options: MergeSyncInfosOptions): SyncInfo;
export declare function syncInfoEquals(s1: SyncInfo, s2: SyncInfo): boolean;
export declare class SyncInfo {
    private version_;
    private e2ee_;
    private activeMasterKeyId_;
    private masterKeys_;
    private noteLockKey_;
    private syncMigrationId_;
    private ppk_;
    private appMinVersion_;
    private revisionServiceEnabled_;
    private revisionServiceTtlDays_;
    constructor(serialized?: string);
    toObject(): {
        version: number;
        e2ee: SyncInfoValueBoolean;
        activeMasterKeyId: SyncInfoValueString;
        masterKeys: MasterKeyEntity[];
        noteLockKey: MasterKeyEntity;
        syncMigrationId: string;
        ppk: SyncInfoValuePublicPrivateKeyPair;
        appMinVersion: string;
        revisionServiceEnabled: SyncInfoValueBoolean;
        revisionServiceTtlDays: SyncInfoValueInt;
    };
    filterSyncInfo(): any;
    serialize(): string;
    load(serialized: string): void;
    setWithTimestamp(fromSyncInfo: SyncInfo, propName: string): void;
    get version(): number;
    set version(v: number);
    get ppk(): PublicPrivateKeyPair;
    set ppk(v: PublicPrivateKeyPair);
    get e2ee(): boolean;
    set e2ee(v: boolean);
    get appMinVersion(): string;
    set appMinVersion(v: string);
    get activeMasterKeyId(): string;
    set activeMasterKeyId(v: string);
    get revisionServiceEnabled(): boolean;
    set revisionServiceEnabled(v: boolean);
    get revisionServiceTtlDays(): number;
    set revisionServiceTtlDays(v: number);
    get masterKeys(): MasterKeyEntity[];
    set masterKeys(v: MasterKeyEntity[]);
    get noteLockKey(): MasterKeyEntity;
    set noteLockKey(v: MasterKeyEntity);
    get syncMigrationId(): string;
    set syncMigrationId(v: string);
    private keyUsesSnakeCaseTimestamp;
    valueAndTimestamp(name: keyof SyncInfo): {
        value: string | number | boolean | PublicPrivateKeyPair | MasterKeyEntity | MasterKeyEntity[] | ((name: string, timestamp: number) => void) | (() => any) | (() => {
            version: number;
            e2ee: SyncInfoValueBoolean;
            activeMasterKeyId: SyncInfoValueString;
            masterKeys: MasterKeyEntity[];
            noteLockKey: MasterKeyEntity;
            syncMigrationId: string;
            ppk: SyncInfoValuePublicPrivateKeyPair;
            appMinVersion: string;
            revisionServiceEnabled: SyncInfoValueBoolean;
            revisionServiceTtlDays: SyncInfoValueInt;
        }) | ((name: string) => number) | (() => string) | ((name: keyof SyncInfo) => /*elided*/ any) | ((serialized: string) => void) | ((fromSyncInfo: SyncInfo, propName: string) => void);
        updatedTime: number;
    };
    keyTimestamp(name: string): number;
    setKeyTimestamp(name: string, timestamp: number): void;
}
export declare function getEncryptionEnabled(): boolean;
export declare function setEncryptionEnabled(v: boolean, activeMasterKeyId?: string): void;
export declare function getActiveMasterKeyId(): string;
export declare function setActiveMasterKeyId(id: string): void;
export declare function getActiveMasterKey(s?: SyncInfo): MasterKeyEntity | null;
export declare function setMasterKeyEnabled(mkId: string, enabled?: boolean): void;
export declare const setMasterKeyHasBeenUsed: (s: SyncInfo, mkId: string) => SyncInfo;
export declare function masterKeyEnabled(mk: MasterKeyEntity): boolean;
export declare function addMasterKey(syncInfo: SyncInfo, masterKey: MasterKeyEntity): void;
export declare function setPpk(ppk: PublicPrivateKeyPair): void;
export declare function masterKeyById(id: string): MasterKeyEntity;
export declare const noteLockKeyConflict: () => NoteLockKeyConflict | null;
export declare const noteLockKeyConflictFromState: (state: State) => boolean;
export declare const adoptNoteLockKeyConflict: () => void;
export declare const checkNoteLockKeyConflict: (local: SyncInfo, remote: SyncInfo, hasLocalLockedNotes: boolean, staleReset: boolean, parkedKeyInUse?: boolean) => void;
export declare const checkNoteLockKeyUnchanged: (snapshot: SyncInfo) => void;
export declare const checkRemoteNoteLockKeyUnchanged: (fetched: SyncInfo, latest: SyncInfo) => void;
export declare const checkNoteLockKeyMigrationId: (s: SyncInfo, isRemote: boolean) => void;
export declare const checkIfCanSync: (s: SyncInfo, appVersion: string) => void;
