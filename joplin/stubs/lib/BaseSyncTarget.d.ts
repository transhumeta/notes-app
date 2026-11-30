// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/BaseSyncTarget.
// There is no implementation: provide your own module with these exports to wire the UI up.
import Logger from '@joplin/utils/Logger';
import Synchronizer from './Synchronizer';
export interface CheckConfigResult {
    ok: boolean;
    errorMessage: string;
}
export default class BaseSyncTarget {
    static dispatch: (action: {
        type: string;
        [key: string]: unknown;
    }) => void;
    private synchronizer_;
    private initState_;
    private logger_;
    private options_;
    private db_;
    protected fileApi_: any;
    constructor(db: any, options?: Record<string, unknown>);
    static supportsConfigCheck(): boolean;
    static requiresPassword(): boolean;
    static description(): string;
    static supportsSelfHosted(): boolean;
    static supportsRecursiveLinkedNotes(): boolean;
    static supportsShare(): boolean;
    option(name: string, defaultValue?: unknown): unknown;
    protected logger(): Logger;
    setLogger(v: Logger): void;
    protected db(): any;
    static unsupportedPlatforms(): string[];
    isAuthenticated(): Promise<boolean>;
    authRouteName(): string;
    static id(): number;
    static targetName(): string;
    static label(): string;
    protected initSynchronizer(): Promise<Synchronizer>;
    protected initFileApi(): Promise<any>;
    fileApi(): Promise<any>;
    setFileApi(v: any): void;
    synchronizer(): Promise<Synchronizer>;
    static checkConfig(_options: any): Promise<CheckConfigResult>;
    syncStarted(): Promise<boolean>;
}
