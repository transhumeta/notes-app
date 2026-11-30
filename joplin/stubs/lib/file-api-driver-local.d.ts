// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/file-api-driver-local.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { DeltaOptions, GetOptions, ItemStat, PutOptions } from './file-api';
import FsDriverBase from './fs-driver-base';
export default class FileApiDriverLocal {
    static fsDriver_: FsDriverBase;
    private fsErrorToJsError_;
    fsDriver(): FsDriverBase;
    stat(path: string): Promise<ItemStat>;
    private metadataFromStat_;
    private metadataFromStats_;
    setTimestamp(path: string, timestampMs: number): Promise<void>;
    delta(path: string, options: DeltaOptions): Promise<{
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
    list(path: string): Promise<{
        items: ItemStat[];
        hasMore: boolean;
        context: unknown;
    }>;
    get(path: string, options: GetOptions): Promise<any>;
    mkdir(path: string): Promise<void>;
    put(path: string, content: string, options?: PutOptions): Promise<void>;
    delete(path: string): Promise<void>;
    move(oldPath: string, newPath: string): Promise<void>;
    format(): void;
    clearRoot(baseDir: string): Promise<void>;
}
