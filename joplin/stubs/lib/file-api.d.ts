// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/file-api.
// There is no implementation: provide your own module with these exports to wire the UI up.
import Logger, { LoggerWrapper } from '@joplin/utils/Logger';
import { RemoteItemMetadata } from './models/BaseItem';
import { Lock, LockClientType, LockType } from './services/synchronizer/LockHandler';
export interface MultiPutItem {
    name: string;
    body: string;
}
export interface RemoteItem {
    id: string;
    path?: string;
    type_?: number;
    isDeleted?: boolean;
    isDir?: boolean;
    updated_time?: number;
    jop_updated_time?: number;
}
export interface PaginatedList {
    items: RemoteItem[];
    hasMore: boolean;
    context: any;
}
export declare const isLocalServer: (url: string) => boolean;
export declare const enableEnhancedBasicDeltaAlgorithm: () => boolean;
export interface DeltaOptions {
    allItemIdsHandler(): Promise<string[]>;
    allItemMetadataHandler(): Promise<Map<string, RemoteItemMetadata>>;
    logger?: LoggerWrapper;
    wipeOutFailSafe: boolean;
}
export declare enum GetOptionsTarget {
    String = "string",
    File = "file"
}
export interface GetOptions {
    target?: GetOptionsTarget;
    path?: string;
    encoding?: string;
    source?: string;
}
export interface PutOptions {
    path?: string;
    source?: string;
}
export interface ListOptions {
    includeHidden?: boolean;
    includeDirs?: boolean;
    syncItemsOnly?: boolean;
    context?: {
        cursor?: string;
    } | null;
}
export interface ItemStat {
    path: string;
    updated_time: number;
    isDir: boolean;
}
declare class FileApi {
    private baseDir_;
    private driver_;
    private logger_;
    private syncTargetId_;
    private tempDirName_;
    requestRepeatCount_: number;
    private remoteDateOffset_;
    private remoteDateNextCheckTime_;
    private remoteDateMutex_;
    private initialized_;
    constructor(baseDir: string | (() => string), driver: any);
    initialize(): Promise<any>;
    get supportsMultiPut(): boolean;
    get supportsMultiDelete(): boolean;
    get supportsAccurateTimestamp(): boolean;
    get supportsLocks(): boolean;
    private fetchRemoteDateOffset_;
    remoteDate(): Promise<Date>;
    requestRepeatCount(): any;
    lastRequests(): any;
    clearLastRequests(): void;
    baseDir(): string;
    tempDirName(): string;
    setTempDirName(v: string): void;
    fsDriver(): import("./fs-driver-base").default;
    driver(): any;
    setSyncTargetId(v: number): void;
    syncTargetId(): number;
    setLogger(l: Logger): void;
    logger(): Logger;
    fullPath(path: string): string;
    list(path?: string, options?: ListOptions): Promise<PaginatedList>;
    setTimestamp(path: string, timestampMs: number): Promise<any>;
    mkdir(path: string): Promise<any>;
    stat(path: string): Promise<ItemStat>;
    get(path: string, options?: GetOptions): Promise<any>;
    put(path: string, content: string | Buffer | null, options?: PutOptions): Promise<any>;
    multiPut(items: MultiPutItem[], options?: {
        source?: string;
    }): Promise<any>;
    multiDelete(paths: string[]): Promise<any>;
    delete(path: string): Promise<any>;
    move(oldPath: string, newPath: string): Promise<any>;
    format(): Promise<any>;
    clearRoot(): Promise<any>;
    delta(path: string, options?: DeltaOptions | null): Promise<PaginatedList>;
    acquireLock(type: LockType, clientType: LockClientType, clientId: string): Promise<Lock>;
    releaseLock(type: LockType, clientType: LockClientType, clientId: string): Promise<any>;
    listLocks(): Promise<any>;
}
declare function basicDelta(path: string, getDirStatFn: (path: string) => ItemStat[] | Promise<ItemStat[]>, options: DeltaOptions): Promise<{
    hasMore: boolean;
    context: {
        timestamp: number;
        filesAtTimestamp: string[];
        statsCache: ItemStat[];
        statIdsCache: string[];
        deletedItemsProcessed: boolean;
    };
    items: any[];
}>;
export { FileApi, basicDelta };
