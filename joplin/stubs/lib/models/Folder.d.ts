// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/models/Folder.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { FolderEntity, FolderIcon } from '../services/database/types';
import { DeleteOptions, ModelType } from '../BaseModel';
import { FolderLoadOptions, SaveOptions } from './utils/types';
import BaseItem from './BaseItem';
import { StateShare } from '../services/share/reducer';
import ResourceService from '../services/ResourceService';
import { LoadOptions } from './utils/types';
export interface FolderEntityWithChildren extends FolderEntity {
    children?: FolderEntity[];
}
export interface SortFolderOptions {
    includeDeleted?: boolean;
}
export default class Folder extends BaseItem {
    static tableName(): string;
    static modelType(): ModelType;
    static newFolder(): FolderEntity;
    static fieldToLabel(field: string): string;
    static notes(parentId: string, options?: LoadOptions): Promise<any[]>;
    static noteIds(parentId: string, options?: LoadOptions): Promise<any[]>;
    static subFolderIds(parentId: string): Promise<string[]>;
    static noteCount(parentId: string): Promise<any>;
    static noteCountsByFolderId(): Promise<Record<string, number>>;
    static markNotesAsConflict(parentId: string): Promise<any>;
    static byId(items: FolderEntity[], id: string): any;
    static deleteAllByShareId(shareId: string, deleteOptions?: DeleteOptions): Promise<void>;
    static batchDelete(folderIds: string[], options: DeleteOptions): Promise<void>;
    static conflictFolderTitle(): string;
    static conflictFolderId(): string;
    static conflictFolder(): FolderEntity;
    private static checkForFolderHierarchyCycle_;
    static addNoteCounts(folders: FolderEntity[], includeCompletedTodos?: boolean): Promise<void>;
    static orderByLastModified(folders: FolderEntity[], dir?: string): Promise<FolderEntity[]>;
    static handleTitleNaturalSorting(items: FolderEntity[], options: {
        order?: {
            by: string;
            dir: string;
        }[];
    }): void;
    static all(options?: FolderLoadOptions): Promise<FolderEntity[]>;
    static childrenIds(folderId: string, options?: LoadOptions): Promise<string[]>;
    static expandTree(folders: FolderEntity[], parentId: string): Promise<void>;
    static allChildrenFolders(folderId: string, { decryptedOnly }?: {
        decryptedOnly?: boolean;
    }): Promise<FolderEntity[]>;
    static rootSharedFolders(activeShares: StateShare[]): Promise<FolderEntity[]>;
    static rootShareFoldersByKeyId(keyId: string): Promise<FolderEntity[]>;
    private static removeDuplicateRootFolders;
    static updateFolderShareIds(activeShares: StateShare[]): Promise<void>;
    static updateNoteShareIds(): Promise<void>;
    static updateResourceShareIds(resourceService: ResourceService): Promise<void>;
    static updateAllShareIds(resourceService: ResourceService, activeShares: StateShare[]): Promise<void>;
    private static updateFolderPublishStatus_;
    static updateNoLongerPublishedFolders(activeShares: StateShare[]): Promise<void>;
    static updateNoLongerSharedItems(activeShareIds: string[]): Promise<void>;
    static allAsTree(folders?: FolderEntity[], options?: FolderLoadOptions & {
        includeNotes?: boolean;
    }): Promise<any[]>;
    static folderPath(folders: FolderEntity[], folderId: string): any[];
    static folderPathString(folders: FolderEntity[], folderId: string, maxTotalLength?: number): string;
    static buildTree(folders: FolderEntity[]): FolderEntityWithChildren[];
    static sortFolderTree(folders?: FolderEntityWithChildren[], options?: SortFolderOptions): Promise<any[]>;
    static loadByTitleAndParent(title: string, parentId: string, options?: LoadOptions): Promise<FolderEntity>;
    static load(id: string, options?: LoadOptions): Promise<FolderEntity>;
    static defaultFolder(): Promise<any>;
    static canNestUnder(folderId: string, targetFolderId: string): Promise<boolean>;
    static moveToFolder(folderId: string, targetFolderId: string): Promise<FolderEntity>;
    static save(o: FolderEntity, options?: SaveOptions & {
        duplicateCheck?: boolean;
        reservedTitleCheck?: boolean;
        stripLeftSlashes?: boolean;
    }): Promise<FolderEntity>;
    static trashItemsOlderThan(ttl: number): Promise<{
        noteIds: string[];
        folderIds: string[];
    }>;
    static serializeIcon(icon: FolderIcon): string;
    static unserializeIcon(icon: string): FolderIcon;
    static shouldShowFolderIcons(folders: FolderEntity[]): boolean;
    static getRealFolders(folders: FolderEntity[]): FolderEntity[];
    static atLeastOneRealFolderExists(folders: FolderEntity[]): boolean;
    static getValidActiveFolder(): Promise<any>;
}
