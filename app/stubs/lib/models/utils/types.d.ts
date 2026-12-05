// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/models/utils/types.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { SqlQuery } from '../../services/database/types';
import type { DecryptedNoteLockKey } from '../../services/noteLock/NoteLockKey';
export declare enum PaginationOrderDir {
    ASC = "ASC",
    DESC = "DESC"
}
export interface PaginationOrder {
    by: string;
    dir: PaginationOrderDir;
    caseInsensitive: boolean;
}
export interface Pagination {
    limit: number;
    order: PaginationOrder[];
    page: number;
    caseInsensitive?: boolean;
}
export interface LoadOptions {
    caseInsensitive?: boolean;
    fields?: string | string[];
    where?: string;
    whereParams?: (string | number | boolean)[];
    order?: {
        by: string;
        dir: string;
        caseInsensitive?: boolean;
    }[];
    limit?: number;
    includeConflicts?: boolean;
    includeDeleted?: boolean;
    useNoteLock?: boolean;
    noteLockKey?: DecryptedNoteLockKey;
}
export interface FolderLoadOptions extends LoadOptions {
    includeConflictFolder?: boolean;
    includeTrash?: boolean;
}
export interface SaveOptions {
    isNew?: boolean;
    oldItem?: Record<string, unknown>;
    fields?: string[];
    userSideValidation?: boolean;
    nextQueries?: SqlQuery[];
    autoTimestamp?: boolean;
    provisional?: boolean;
    ignoreProvisionalFlag?: boolean;
    dispatchUpdateAction?: boolean;
    dispatchOptions?: {
        preserveSelection?: boolean;
        noteMovedToFolder?: boolean;
    };
    disableReadOnlyCheck?: boolean;
    useNoteLock?: boolean;
    noteLockKey?: DecryptedNoteLockKey;
    changeSource?: number;
    changeId?: string;
}
