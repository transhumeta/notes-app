// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/ResourceFetcher.
// There is no implementation: provide your own module with these exports to wire the UI up.
import BaseService from './BaseService';
import Logger from '@joplin/utils/Logger';
export default class ResourceFetcher extends BaseService {
    static instance_: ResourceFetcher;
    dispatch: (action: {
        type: string;
        [key: string]: unknown;
    }) => void;
    private logger_;
    private queue_;
    private fetchingItems_;
    private maxDownloads_;
    private addingResources_;
    private eventEmitter_;
    private autoAddResourcesCalls_;
    private fileApi_;
    private updateReportIID_;
    private scheduleQueueProcessIID_;
    private scheduleAutoAddResourcesIID_;
    constructor(fileApi?: any);
    static instance(): ResourceFetcher;
    on(eventName: string, callback: (...args: any[]) => void): any;
    off(eventName: string, callback: (...args: any[]) => void): any;
    setLogger(logger: Logger): void;
    logger(): Logger;
    setFileApi(v: any): void;
    fileApi(): Promise<any>;
    private queuedItemIndex_;
    updateReport(): void;
    markForDownload(resourceIds: string[] | string): Promise<void>;
    queueDownload_(resourceId: string, priority?: string): boolean;
    private startDownload_;
    private processQueue_;
    waitForAllFinished(): Promise<unknown>;
    autoAddResources(limit?: number): Promise<void>;
    start(): Promise<void>;
    startAndWait(): Promise<void>;
    scheduleQueueProcess(): void;
    scheduleAutoAddResources(): void;
    fetchAll(): Promise<void>;
    destroy(): Promise<void>;
}
