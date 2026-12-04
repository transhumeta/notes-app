// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/Synchronizer.
// There is no implementation: provide your own module with these exports to wire the UI up.
import Logger from '@joplin/utils/Logger';
import LockHandler from './services/synchronizer/LockHandler';
import { AppType } from './models/Setting';
import MigrationHandler from './services/synchronizer/MigrationHandler';
import ResourceService from './services/ResourceService';
import EncryptionService from './services/e2ee/EncryptionService';
import ShareService from './services/share/ShareService';
import { FileApi, RemoteItem } from './file-api';
import JoplinDatabase from './JoplinDatabase';
import { SyncAction } from './services/synchronizer/utils/types';
import { PlaintextUploadConfirmation } from './models/utils/checkPlaintextUploadConfirmed';
export interface ProgressReport {
    errors: (Error | string)[];
    state?: string;
    startTime?: number;
    completedTime?: number;
    [counterKey: string]: unknown;
}
export interface SyncContext {
    delta?: unknown;
}
export interface SyncStartOptions {
    onProgress?: (report: ProgressReport) => void;
    context?: SyncContext;
    syncSteps?: string[];
    throwOnError?: boolean;
    saveContextHandler?: (newContext: SyncContext) => void;
}
export default class Synchronizer {
    static verboseMode: boolean;
    static partialSyncSteps: string[];
    private db_;
    private api_;
    private appType_;
    private logger_;
    private state_;
    private cancelling_;
    maxResourceSize_: number;
    private downloadQueue_;
    private clientId_;
    private lockHandler_;
    private migrationHandler_;
    private encryptionService_;
    private resourceService_;
    private syncTargetIsLocked_;
    private shareService_;
    private lockClientType_;
    private pendingPlaintextUploadConfirmations_;
    testingHooks_: string[];
    private onProgress_;
    private progressReport_;
    dispatch: Function;
    constructor(db: JoplinDatabase, api: FileApi, appType: AppType);
    state(): string;
    db(): JoplinDatabase;
    api(): FileApi;
    clientId(): string;
    setLogger(l: Logger): Logger;
    logger(): Logger;
    lockHandler(): LockHandler;
    private lockClientType;
    migrationHandler(): MigrationHandler;
    maxResourceSize(): number;
    setShareService(v: ShareService): void;
    confirmPlaintextUploads(confirmations: PlaintextUploadConfirmation[]): void;
    get pendingPlaintextUploadConfirmations(): ReadonlySet<string>;
    setEncryptionService(v: EncryptionService): void;
    encryptionService(): EncryptionService;
    setResourceService(v: ResourceService): void;
    protected resourceService(): ResourceService;
    waitForSyncToFinish(): Promise<void>;
    private static reportHasErrors;
    private static completionTime;
    static reportToLines(report: ProgressReport): any[];
    logSyncOperation(action: SyncAction | 'cancelling' | 'starting' | 'fetchingTotal' | 'fetchingProcessed' | 'finished', local?: {
        id?: string;
        path?: string;
        type_?: number;
    }, remote?: RemoteItem, message?: string, actionCount?: number): void;
    logSyncSummary(report: ProgressReport): Promise<void>;
    cancel(): Promise<unknown>;
    cancelling(): boolean;
    logLastRequests(): void;
    static stateToLabel(state: string): string;
    isFullSync(steps: string[]): boolean;
    private lockErrorStatus_;
    private setPpkIfNotExist;
    private apiCall;
    private releasePlaintextUploadHeldBackItems;
    start(options?: SyncStartOptions): Promise<{
        delta?: unknown;
    }>;
}
