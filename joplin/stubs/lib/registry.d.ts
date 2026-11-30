// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/registry.
// There is no implementation: provide your own module with these exports to wire the UI up.
import Logger from '@joplin/utils/Logger';
import JoplinDatabase from './JoplinDatabase';
import { Dispatch } from 'redux';
import { SyncStartOptions } from './Synchronizer';
import BaseSyncTarget from './BaseSyncTarget';
declare class Registry {
    private syncTargets_;
    private logger_;
    private schedSyncCalls_;
    private waitForReSyncCalls_;
    private setupRecurrentCalls_;
    private timerCallbackCalls_;
    private showErrorMessageBoxHandler_;
    private scheduleSyncId_;
    private recurrentSyncId_;
    private db_;
    private isOnMobileData_;
    private dispatch_;
    logger(): Logger;
    setLogger(l: Logger): void;
    setShowErrorMessageBoxHandler(v: (message: string) => void): void;
    showErrorMessageBox(message: string): void;
    setDispatch(dispatch: Dispatch): void;
    private dispatch;
    setIsOnMobileData(isOnMobileData: boolean): void;
    resetSyncTarget(syncTargetId?: number): void;
    syncTargetNextcloud(): BaseSyncTarget;
    syncAsYouTypeInterval(): number;
    defaultScheduleInterval(): number;
    syncTarget: (syncTargetId?: number) => BaseSyncTarget;
    waitForSyncFinishedThenSync: () => Promise<void>;
    scheduleSync: (delay?: number, syncOptions?: SyncStartOptions, doWifiConnectionCheck?: boolean) => Promise<unknown>;
    setupRecurrentSync(): void;
    setDb: (v: JoplinDatabase) => void;
    db(): JoplinDatabase;
    private cancelTimers_;
    cancelTimers: () => Promise<unknown>;
}
export type { Registry };
declare const reg: Registry;
export { reg };
