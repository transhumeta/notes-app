// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/AsyncActionQueue.
// There is no implementation: provide your own module with these exports to wire the UI up.
export interface QueueItemAction<Context> {
    (context: Context): void | Promise<void>;
}
export interface QueueItem<Context> {
    action: QueueItemAction<Context>;
    context: Context;
}
export declare enum IntervalType {
    Debounce = 1,
    Fixed = 2
}
type CanSkipTaskHandler<Context> = (current: QueueItem<Context>, next: QueueItem<Context>) => boolean;
export default class AsyncActionQueue<Context = void> {
    private queue_;
    private interval_;
    private intervalType_;
    private scheduleProcessingIID_;
    private processing_;
    private processingFinishedPromise_;
    private onProcessingFinished_;
    private onProcessingFailed_;
    constructor(interval?: number, intervalType?: IntervalType);
    private handleProcessingFailure_;
    private resetFinishProcessingPromise_;
    private canSkipTaskHandler_;
    setCanSkipTaskHandler(callback: CanSkipTaskHandler<Context>): void;
    push(action: QueueItemAction<Context>, context?: Context): void;
    get isEmpty(): boolean;
    private scheduleProcessing;
    private processQueue;
    reset(): Promise<void>;
    processAllNow(): Promise<void>;
    waitForAllDone(): Promise<void>;
}
export {};
