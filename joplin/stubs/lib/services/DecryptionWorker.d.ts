// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/DecryptionWorker.
// There is no implementation: provide your own module with these exports to wire the UI up.
import Logger from '@joplin/utils/Logger';
import KvStore from './KvStore';
import EncryptionService from './e2ee/EncryptionService';
interface DecryptionResult {
    skippedItemCount?: number;
    decryptedItemCounts?: Record<number, number>;
    decryptedItemCount?: number;
    error: Error | null;
}
interface DecryptionWorkerStartOptions {
    masterKeyNotLoadedHandler?: 'throw' | 'dispatch';
    errorHandler?: 'log' | 'throw';
}
export default class DecryptionWorker {
    static instance_: DecryptionWorker;
    private state_;
    private logger_;
    dispatch: (action: {
        type: string;
        [key: string]: unknown;
    }) => void;
    private scheduleId_;
    private eventEmitter_;
    private kvStore_;
    private maxDecryptionAttempts_;
    private taskQueue_;
    private encryptionService_;
    constructor();
    setLogger(l: Logger): void;
    logger(): Logger;
    on(eventName: string, callback: (...args: any[]) => void): any;
    off(eventName: string, callback: (...args: any[]) => void): any;
    static instance(): DecryptionWorker;
    setEncryptionService(v: EncryptionService): void;
    setKvStore(v: KvStore): void;
    encryptionService(): EncryptionService;
    kvStore(): KvStore;
    scheduleStart(): Promise<void>;
    decryptionDisabledItems(): Promise<{
        type_: number;
        id: string;
        reason: string;
    }[]>;
    clearDisabledItem(typeId: number, itemId: string): Promise<void>;
    clearDisabledItems(): Promise<void>;
    dispatchReport(report: Record<string, unknown>): void;
    private start_;
    start(options?: DecryptionWorkerStartOptions): Promise<DecryptionResult>;
    destroy(): Promise<void>;
}
export {};
