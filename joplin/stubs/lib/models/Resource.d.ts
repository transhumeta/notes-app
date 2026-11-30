// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/models/Resource.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { DeleteOptions } from '../BaseModel';
import FsDriverBase from '../fs-driver-base';
import BaseItem from './BaseItem';
import { ResourceEntity, ResourceLocalStateEntity, ResourceOcrStatus } from '../services/database/types';
import { PlaintextUploadConfirmations } from './utils/checkPlaintextUploadConfirmed';
import ShareService from '../services/share/ShareService';
import { LoadOptions } from './utils/types';
import { SaveOptions } from './utils/types';
import { MarkupLanguage } from '@joplin/renderer';
import { RecognizeResultLine } from '../services/ocr/utils/types';
export declare const resourceOcrStatusToString: (status: ResourceOcrStatus) => string;
export type NoteResourceSortField = 'title' | 'size';
export type NoteResourceSortDirection = 'asc' | 'desc';
export interface NoteResourceQueryOptions {
    searchQuery?: string;
    sortField?: NoteResourceSortField;
    sortDirection?: NoteResourceSortDirection;
    limit?: number;
    offset?: number;
}
export interface NoteResourceQueryResult {
    items: ResourceEntity[];
    hasMore: boolean;
}
export default class Resource extends BaseItem {
    static IMAGE_MAX_DIMENSION: number;
    static FETCH_STATUS_IDLE: number;
    static FETCH_STATUS_STARTED: number;
    static FETCH_STATUS_DONE: number;
    static FETCH_STATUS_ERROR: number;
    static shareService_: ShareService;
    static fsDriver_: FsDriverBase;
    static tableName(): string;
    static modelType(): import("../BaseModel").ModelType;
    static encryptionService(): import("../services/e2ee/EncryptionService").default;
    protected static shareService(): ShareService;
    static isSupportedImageMimeType(type: string): boolean;
    static fetchStatuses(resourceIds: string[]): Promise<{
        resource_id: string;
        fetch_status: number;
    }[]>;
    static sharedResourceIds(): Promise<string[]>;
    static errorFetchStatuses(): Promise<import("../database").Row[]>;
    static needToBeFetched(resourceDownloadMode?: string, limit?: number): Promise<any[]>;
    static resetStartedFetchStatus(): Promise<any>;
    static resetFetchErrorStatus(resourceId: string): Promise<void>;
    static fsDriver(): FsDriverBase;
    static friendlyFilename(resource: ResourceEntity): string;
    static baseDirectoryPath(): string;
    static baseRelativeDirectoryPath(): string;
    static filename(resource: ResourceEntity, encryptedBlob?: boolean): string;
    static friendlySafeFilename(resource: ResourceEntity): string;
    static relativePath(resource: ResourceEntity, encryptedBlob?: boolean): string;
    static fullPath(resource: ResourceEntity, encryptedBlob?: boolean): string;
    static isReady(resource: ResourceEntity): Promise<boolean>;
    static readyStatus(resource: ResourceEntity): Promise<"notDownloaded" | "encrypted" | "notFound" | "ok">;
    static requireIsReady(resource: ResourceEntity): Promise<void>;
    static decrypt(item: ResourceEntity): Promise<any>;
    static plaintextUploadRevealsNothingNew(): Promise<boolean>;
    static fullPathForSyncUpload(resource: ResourceEntity, confirmedPlaintextUploads?: PlaintextUploadConfirmations): Promise<{
        path: string;
        resource: ResourceEntity;
    }>;
    static markupTag(resource: ResourceEntity & {
        alt?: string;
    }, markupLanguage?: MarkupLanguage): string;
    static internalUrl(resource: ResourceEntity): string;
    static pathToId(path: string): string;
    static content(resource: ResourceEntity): Promise<any>;
    static isResourceUrl(url: string): boolean;
    static urlToId(url: string): string;
    static localState(resourceOrId: ResourceEntity | string): Promise<ResourceLocalStateEntity>;
    static setLocalStateQueries(resourceOrId: ResourceEntity | string, state: ResourceLocalStateEntity): {
        sql: string;
        params: any[];
    }[];
    static setLocalState(resourceOrId: ResourceEntity | string, state: ResourceLocalStateEntity): Promise<void>;
    static needFileSizeSet(): Promise<any[]>;
    static setFileSizeOnly(resourceId: string, fileSize: number): Promise<any>;
    static batchDelete(ids: string[], options?: DeleteOptions): Promise<void>;
    static markForDownload(resourceId: string): Promise<void>;
    static downloadedButEncryptedBlobCount(excludedIds?: string[]): Promise<any>;
    static downloadStatusCounts(status: number): Promise<any>;
    static createdLocallyCount(): Promise<any>;
    static fetchStatusToLabel(status: number): string;
    static updateResourceBlobContent(resourceId: string, newBlobFilePath: string): Promise<ResourceEntity>;
    static resourceBlobContent(resourceId: string, encoding?: string): Promise<any>;
    static duplicateResource(resourceId: string, propertyOverrides?: ResourceEntity): Promise<ResourceEntity>;
    static resourceConflictFolderId(): Promise<string>;
    private static resourceConflictFolder;
    static mustHandleConflict(local: ResourceEntity, remote: ResourceEntity): boolean;
    static createConflictResourceNote(resource: ResourceEntity): Promise<void>;
    private static baseNeedOcrQuery;
    static needOcrCount(supportedMimeTypes: string[]): Promise<number>;
    static needOcr(supportedMimeTypes: string[], skippedResourceIds: string[], limit: number, options: LoadOptions): Promise<ResourceEntity[]>;
    private static resetOcrStatus;
    static serializeOcrDetails(details: RecognizeResultLine[]): string;
    static unserializeOcrDetails(s: string): RecognizeResultLine[] | null;
    static resourceOcrTextsByIds(ids: string[]): Promise<ResourceEntity[]>;
    static allForNormalization(updatedTime: number, id: string, limit?: number, options?: LoadOptions): Promise<any[]>;
    static noteResources(options?: NoteResourceQueryOptions): Promise<NoteResourceQueryResult>;
    static save(o: ResourceEntity, options?: SaveOptions): Promise<ResourceEntity>;
    static load(id: string, options?: LoadOptions): Promise<ResourceEntity>;
}
