// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/ResourceEditWatcher/index.
// There is no implementation: provide your own module with these exports to wire the UI up.
import Logger, { LoggerWrapper } from '@joplin/utils/Logger';
type OpenItemFn = (path: string) => void;
type GetWindowIdFn = () => string;
export default class ResourceEditWatcher {
    private static instance_;
    private logger_;
    private dispatch;
    private watcher_;
    private chokidar_;
    private watchedItems_;
    private eventEmitter_;
    private tempDir_;
    private openItem_;
    private getActiveWindowId_;
    constructor();
    initialize(logger: Logger | LoggerWrapper, dispatch: (action: {
        type: string;
        [key: string]: unknown;
    }) => void, openItem: OpenItemFn, getWindowId: GetWindowIdFn): void;
    static instance(): ResourceEditWatcher;
    private tempDir;
    logger(): LoggerWrapper | Logger;
    on(eventName: string, callback: (...args: any[]) => void): any;
    off(eventName: string, callback: (...args: any[]) => void): any;
    externalApi(): {
        openAndWatch: ({ resourceId }: {
            resourceId: string;
        }) => Promise<void>;
        watch: ({ resourceId }: {
            resourceId: string;
        }) => Promise<void>;
        stopWatching: ({ resourceId }: {
            resourceId: string;
        }) => Promise<void>;
        isWatched: ({ resourceId }: {
            resourceId: string;
        }) => Promise<boolean>;
    };
    private watchFile;
    private makeEditPath;
    private copyResourceToEditablePath;
    private watch;
    openAndWatch(resourceId: string): Promise<void>;
    openAsReadOnly(resourceId: string): Promise<void>;
    stopWatching(resourceId: string): Promise<void>;
    stopWatchingAll(sourceWindow: string): Promise<void>;
    private watchedItemByResourceId;
    private watchedItemByPath;
}
export {};
