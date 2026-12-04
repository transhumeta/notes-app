// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/synchronizer/MigrationHandler.
// There is no implementation: provide your own module with these exports to wire the UI up.
import LockHandler, { LockClientType } from './LockHandler';
import BaseService from '../BaseService';
import { FileApi } from '../../file-api';
import JoplinDatabase from '../../JoplinDatabase';
import { SyncInfo } from './syncInfoUtils';
export type MigrationFunction = (api: FileApi, db: JoplinDatabase) => Promise<void>;
interface SyncTargetInfo {
    version: number;
}
export default class MigrationHandler extends BaseService {
    private api_;
    private lockHandler_;
    private clientType_;
    private clientId_;
    private db_;
    constructor(api: FileApi, db: JoplinDatabase, lockHandler: LockHandler, clientType: LockClientType, clientId: string);
    fetchSyncTargetInfo(): Promise<SyncTargetInfo>;
    private serializeSyncTargetInfo;
    checkCanSync(remoteInfo?: SyncInfo): Promise<void>;
    upgrade(targetVersion?: number): Promise<void>;
}
export {};
