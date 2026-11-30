// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/models/Note.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { DeleteOptions, ModelType } from '../BaseModel';
import BaseItem from './BaseItem';
import { NoteEntity, SyncItemEntity } from '../services/database/types';
import { LoadOptions, SaveOptions } from './utils/types';
import { StateShare } from '../services/share/reducer';
export interface PreviewsOrder {
    by: string;
    dir: string;
}
export interface DuplicateOptions {
    changes?: Partial<NoteEntity>;
    uniqueTitle?: string;
    duplicateResources?: boolean;
    ensureUniqueTitle?: boolean;
}
export interface PreviewsOptions {
    order?: PreviewsOrder[];
    conditions?: string[];
    conditionsParams?: (string | number | boolean)[];
    fields?: string[] | string;
    uncompletedTodosOnTop?: boolean;
    showCompletedTodos?: boolean;
    anywherePattern?: string;
    itemTypes?: string[];
    limit?: number;
    titlePattern?: string;
}
interface ByTitleAndParentOptions {
    title: string;
    whereParentIn: string[];
    fields: string[];
}
export default class Note extends BaseItem {
    static defaultIntevalBetweenNotes: number;
    static updateGeolocationEnabled_: boolean;
    private static geolocationUpdating_;
    private static geolocationCache_;
    private static dueDateObjects_;
    static tableName(): string;
    static fieldToLabel(field: string): string;
    static serializeForEdit(note: NoteEntity): Promise<string>;
    static unserializeForEdit(content: string): Promise<any>;
    static serializeAllProps(note: NoteEntity): Promise<string>;
    static minimalSerializeForDisplay(note: NoteEntity): Promise<string>;
    static defaultTitle(noteBody: string): string;
    static defaultTitleFromBody(body: string): string;
    static geolocationUrl(note: NoteEntity): any;
    static geoLocationUrlFromLatLong(lat: number, long: number): any;
    static modelType(): ModelType;
    static linkedItemIds(body: string): string[];
    static serializeExtractedResourceIds(resourceIds: string[]): string;
    static unserializeExtractedResourceIds(serializedIds: string): string[];
    static linkedItems(body: string): Promise<any[]>;
    static linkedItemIdsByType(type: ModelType, body: string): Promise<string[]>;
    static linkedResourceIds(body: string): Promise<string[]>;
    static linkedNoteIds(body: string): Promise<string[]>;
    static replaceResourceInternalToExternalLinks(body: string, options?: {
        useAbsolutePaths?: boolean;
    }): Promise<string>;
    static replaceResourceExternalToInternalLinks(body: string, options?: {
        useAbsolutePaths?: boolean;
    }): Promise<string>;
    private static replaceResourceExternalToInternalLinks_;
    static new(parentId?: string): any;
    static newTodo(parentId?: string): any;
    static sortNotes(notes: NoteEntity[], orders: {
        by: string;
        dir: string;
    }[], uncompletedTodosOnTop: boolean): NoteEntity[];
    static previewFieldsWithDefaultValues(options?: {
        includeTimestamps?: boolean;
    }): Record<string, unknown>;
    static previewFields(options?: {
        includeTimestamps?: boolean;
    }): string[];
    static previewFieldsSql(fields?: string[]): string;
    static loadFolderNoteByField(folderId: string, field: string, value: string | number | boolean): Promise<NoteEntity>;
    static previews(parentId: string, options?: PreviewsOptions): Promise<NoteEntity[]>;
    static preview(noteId: string, options?: {
        fields?: string | string[] | null;
        excludeConflicts?: boolean;
    }): Promise<any>;
    static search(options?: any): Promise<NoteEntity[]>;
    static conflictedNotes(): Promise<any[]>;
    static conflictedCount(): Promise<any>;
    static syncIneligibleConflictedCount(): Promise<any>;
    static indexableCount(): Promise<any>;
    static hasLockedNoteInFolderTrees(folderIds: string[]): Promise<boolean>;
    static hasLockedNotes(): Promise<boolean>;
    static lockedNoteIds(): Promise<string[]>;
    static unconflictedNotes(): Promise<any[]>;
    static updatePublishedNotes(activeShares: StateShare[]): Promise<void>;
    static updateNoLongerPublishedNotes(activeShares: StateShare[]): Promise<void>;
    static updateGeolocation(noteId: string): Promise<NoteEntity | null>;
    static filter(note: NoteEntity): any;
    static copyToFolder(noteId: string, folderId: string): Promise<NoteEntity>;
    static moveToFolder(noteId: string, folderId: string, saveOptions?: SaveOptions | null): Promise<NoteEntity>;
    static changeNoteType(note: NoteEntity, type: string): NoteEntity;
    static toggleIsTodo(note: NoteEntity): NoteEntity;
    static toggleTodoCompleted(note: NoteEntity): NoteEntity;
    static duplicateMultipleNotes(noteIds: string[], options?: DuplicateOptions): Promise<void>;
    private static duplicateNoteResources;
    static duplicate(noteId: string, options?: DuplicateOptions): Promise<NoteEntity>;
    static noteIsOlderThan(noteId: string, date: number): Promise<boolean>;
    static load(id: string, options?: LoadOptions): Promise<NoteEntity>;
    static save(o: NoteEntity, options?: SaveOptions): Promise<NoteEntity>;
    static batchDelete(ids: string[], options?: DeleteOptions): Promise<void>;
    static permanentlyDeleteMessage(noteIds: string[]): Promise<string | null>;
    static dueNotes(): Promise<any[]>;
    static needAlarm(note: NoteEntity): boolean;
    static dueDateObject(note: NoteEntity): Date;
    static mustHandleConflict(localNote: NoteEntity, remoteNote: NoteEntity): boolean;
    static markupLanguageToLabel(markupLanguageId: number): "Markdown" | "HTML";
    static customOrderByColumns(): {
        by: string;
        dir: string;
    }[];
    private static updateNoteOrder_;
    static insertNotesAt(folderId: string, noteIds: string[], index: number, uncompletedTodosOnTop: boolean, showCompletedTodos: boolean): Promise<void>;
    static handleTitleNaturalSorting(items: NoteEntity[], options: {
        order?: {
            by: string;
            dir: string;
        }[];
    }): void;
    static createConflictNote(sourceNote: NoteEntity, changeSource: number, includeConflictOriginalId?: boolean): Promise<NoteEntity>;
    static setBaseConflictNoteId(syncTarget: number, noteId: string, conflictNoteId: string): Promise<void>;
    static syncBaseContent(syncTarget: number, noteId: string): Promise<SyncItemEntity>;
    static getNextOrderValue(folderId: string): Promise<number>;
    static allByTitleAndParent({ title, whereParentIn: parentIds, fields }: ByTitleAndParentOptions): Promise<NoteEntity[]>;
}
export {};
