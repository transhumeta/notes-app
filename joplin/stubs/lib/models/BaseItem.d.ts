// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/models/BaseItem.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { ModelType, DeleteOptions } from '../BaseModel';
import { BaseItemEntity, DeletedItemEntity, SyncItemEntity } from '../services/database/types';
import BaseModel from '../BaseModel';
import ShareService from '../services/share/ShareService';
import type EncryptionService from '../services/e2ee/EncryptionService';
import type RevisionService from '../services/RevisionService';
import { PlaintextUploadConfirmations } from './utils/checkPlaintextUploadConfirmed';
import { LoadOptions, SaveOptions } from './utils/types';
import { State as ShareState } from '../services/share/reducer';
export interface ItemsThatNeedDecryptionResult {
    hasMore: boolean;
    items: BaseItemEntity[];
}
export interface ItemThatNeedSync {
    id: string;
    sync_time: number;
    remote_item_updated_time: number;
    type_: ModelType;
    updated_time: number;
    encryption_applied: number;
    share_id: string;
}
export interface ItemsThatNeedSyncResult {
    hasMore: boolean;
    items: ItemThatNeedSync[];
    neverSyncedItemIds: string[];
}
export interface RemoteItemMetadata {
    item_id: string;
    updated_time: number;
    sync_time: number;
}
export interface EncryptedItemsStats {
    encrypted: number;
    total: number;
}
export interface SyncItemBaseVersion {
    base_body: string;
    base_title: string;
    base_conflict_note_id: string;
}
export interface UnserializeAndValidateOptions {
    content: string;
    itemPath: string;
}
export default class BaseItem extends BaseModel {
    static encryptionService_: EncryptionService;
    static revisionService_: RevisionService;
    static shareService_: ShareService;
    private static syncShareCache_;
    static syncItemDefinitions_: any[];
    static SYNC_ITEM_LOCATION_LOCAL: number;
    static SYNC_ITEM_LOCATION_REMOTE: number;
    static useUuid(): boolean;
    static encryptionSupported(): boolean;
    static loadClass(className: string, classRef: any): void;
    static get syncShareCache(): ShareState;
    static set syncShareCache(v: ShareState);
    static findUniqueItemTitle(title: string, parentId?: string): Promise<string>;
    static getClass<T extends typeof BaseItem>(name: string): T;
    static getClassByItemType(itemType: ModelType): any;
    static syncedCount(syncTarget: number): Promise<any>;
    static systemPath(itemOrId: any, extension?: string): string;
    static isSystemPath(path: string): boolean;
    static itemClass(item: any): typeof BaseItem;
    static syncedItemIds(syncTarget: number): Promise<any[]>;
    static remoteItemMetadata(syncTarget: number): Promise<Map<string, RemoteItemMetadata>>;
    static syncItem(syncTarget: number, itemId: string, options?: LoadOptions): Promise<SyncItemEntity>;
    static allSyncItems(syncTarget: number): Promise<import("../database").Row[]>;
    static pathToId(path: string): string;
    static loadItemByPath(path: string): Promise<any>;
    static loadItemById(id: string, options?: LoadOptions): Promise<any>;
    static loadItemsByIds(ids: string[]): Promise<any[]>;
    static loadItemsByIdsOrFail(ids: string[]): Promise<any[]>;
    static loadItemsByTypeAndIds(itemType: ModelType, ids: string[], options?: LoadOptions): Promise<any[]>;
    static loadItemByTypeAndId(itemType: ModelType, id: string, options?: LoadOptions): Promise<any>;
    static loadItemByField(itemType: number, field: string, value: string | number | boolean): Promise<any>;
    static loadItem(itemType: ModelType, id: string, options?: LoadOptions): Promise<any>;
    static deleteItem(itemType: ModelType, id: string, options: DeleteOptions): Promise<void>;
    static delete(id: string, options?: DeleteOptions): Promise<void>;
    static batchDelete(ids: string[], options: DeleteOptions): Promise<void>;
    static deletedItems(syncTarget: number): Promise<DeletedItemEntity[]>;
    static deletedItemCount(syncTarget: number): Promise<any>;
    static allItemsInTrash(): Promise<{
        noteIds: any[];
        folderIds: any[];
    }>;
    static remoteDeletedItems(syncTarget: number, itemIds: string[]): Promise<void>;
    static serialize_format(propName: string, propValue: any): any;
    static unserialize_format(type: ModelType, propName: string, propValue: any): any;
    static serialize(item: any, shownKeys?: any[]): Promise<string>;
    static encryptionService(): EncryptionService;
    static revisionService(): RevisionService;
    protected static shareService(): ShareService;
    protected static plaintextUploadConfirmationExemptFields(): string[];
    static plaintextUploadRevealsNothingNew(local: BaseItemEntity, remote: BaseItemEntity): Promise<boolean>;
    static serializeForSync(item: BaseItemEntity, confirmedPlaintextUploads?: PlaintextUploadConfirmations): Promise<string>;
    static decrypt(item: any): Promise<any>;
    static unserialize(content: string): Promise<any>;
    static unserializeAndValidate({ content, itemPath }: UnserializeAndValidateOptions): Promise<any>;
    static encryptedItemsStats(): Promise<EncryptedItemsStats>;
    static encryptedItemsCount(): Promise<number>;
    static hasEncryptedItems(): Promise<boolean>;
    static itemsThatNeedDecryption(exclusions?: string[], limit?: number): Promise<ItemsThatNeedDecryptionResult>;
    static itemHasBeenSynced(itemId: string): Promise<boolean>;
    static itemsThatNeedSync(syncTarget: number, limit?: number, cancelling?: () => boolean): Promise<ItemsThatNeedSyncResult>;
    static syncItemClassNames(): string[];
    static encryptableItemClassNames(): any[];
    static syncItemTypes(): ModelType[];
    static modelTypeToClassName(type: number): any;
    static syncDisabledItems(syncTargetId: number): Promise<any[]>;
    static plaintextUploadHeldBackSyncItems(syncTargetId: number, itemIds?: string[]): Promise<SyncItemEntity[]>;
    static syncDisabledIdsAmong(syncTargetId: number, itemIds: string[]): Promise<string[]>;
    static resetSyncTime(syncTargetId: number, itemId: string): Promise<void>;
    static releasePlaintextUploadHeldBackItems(syncTargetId: number, itemIds: string[]): Promise<void>;
    static ignorePlaintextUploadHeldBackItems(syncTargetId: number, itemIds: string[]): Promise<void>;
    static syncDisabledItemsCount(syncTargetId: number, includeIgnored?: boolean): Promise<any>;
    static syncDisabledItemsCountIncludingIgnored(syncTargetId: number): Promise<any>;
    static updateSyncTimeQueries(syncTarget: number, item: any, syncTime: number, base?: SyncItemBaseVersion, remoteItemUpdatedTime?: number, syncDisabled?: boolean, syncDisabledReason?: string, itemLocation?: number): {
        sql: string;
        params: any[];
    }[];
    static saveSyncBaseContent(syncTarget: number, noteId: string, body: string, title: string): Promise<void>;
    static saveSyncTime(syncTarget: number, item: any, syncTime: number, remoteItemUpdatedTime?: number, base?: SyncItemBaseVersion): Promise<void>;
    static saveSyncDisabled(syncTargetId: number, item: {
        id?: string;
        type_?: number;
        sync_time?: number;
        remote_item_updated_time?: number;
    }, syncDisabledReason: string, itemLocation?: number): Promise<void>;
    static saveSyncEnabled(itemType: ModelType, itemId: string): Promise<void>;
    static ignoreItemSyncWarning(syncTarget: number, item: {
        type_?: number;
        id?: string;
    }): Promise<void>;
    static unignoreItemSyncWarning(syncTarget: number, item: {
        type_?: number;
        id?: string;
    }): Promise<void>;
    static deleteOrphanSyncItems(): Promise<void>;
    static displayTitle(item: {
        title?: string;
        encryption_applied?: number | boolean;
    }): string;
    static markAllNonEncryptedForSync(): Promise<void>;
    static updateShareStatus(item: BaseItemEntity, isShared: boolean): Promise<boolean>;
    static forceSync(itemId: string): Promise<void>;
    static forceSyncAll(): Promise<void>;
    static save(o: any, options?: SaveOptions): Promise<any>;
    static markdownTag(itemOrId: string | {
        id?: string;
        title?: string;
    }): string;
    static isMarkdownTag(md: string | null | undefined): boolean;
    static remoteItemSyncTime(remoteUpdatedTime: number): number;
}
