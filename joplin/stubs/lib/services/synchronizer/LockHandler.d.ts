// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/synchronizer/LockHandler.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { FileApi } from '../../file-api';
import { AppType } from '../../models/Setting';
export declare enum LockType {
    None = 0,
    Sync = 1,
    Exclusive = 2
}
export declare enum LockClientType {
    Desktop = 1,
    Mobile = 2,
    Cli = 3
}
export interface Lock {
    id?: string;
    type: LockType;
    clientType: LockClientType;
    clientId: string;
    updatedTime?: number;
}
export declare function lockNameToObject(name: string, updatedTime?: number): Lock;
export declare function appTypeToLockType(appType: AppType): LockClientType;
export declare function hasActiveLock(locks: Lock[], currentDate: Date, lockTtl: number, lockType: LockType, clientType?: LockClientType, clientId?: string): boolean;
export declare function activeLock(locks: Lock[], currentDate: Date, lockTtl: number, lockType: LockType, clientType?: LockClientType, clientId?: string): Lock;
export interface AcquireLockOptions {
    clearExistingSyncLocksFromTheSameClient?: boolean;
    timeoutMs?: number;
}
export interface LockHandlerOptions {
    autoRefreshInterval?: number;
    lockTtl?: number;
}
export declare const defaultLockTtl: number;
export default class LockHandler {
    private api_;
    private refreshTimers_;
    private autoRefreshInterval_;
    private lockTtl_;
    private enabled_;
    constructor(api: FileApi, options?: LockHandlerOptions);
    get enabled(): boolean;
    set enabled(v: boolean);
    get lockTtl(): number;
    set lockTtl(v: number);
    get useBuiltInLocks(): boolean;
    private lockFilename;
    private lockTypeFromFilename;
    private lockFilePath;
    private lockFileToObject;
    locks(lockType?: LockType): Promise<Lock[]>;
    private saveLock;
    saveLock_(lock: Lock): Promise<void>;
    private acquireSyncLock;
    private lockToClientString;
    private acquireExclusiveLock;
    private autoLockRefreshHandle;
    currentDate(): Promise<Date>;
    startAutoLockRefresh(lock: Lock, errorHandler: (error: Error) => void): string;
    stopAutoLockRefresh(lock: Lock): void;
    acquireLock(lockType: LockType, clientType: LockClientType, clientId: string, options?: AcquireLockOptions): Promise<Lock>;
    releaseLock(lockType: LockType, clientType: LockClientType, clientId: string): Promise<void>;
}
