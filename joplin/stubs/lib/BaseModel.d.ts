// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/BaseModel.
// There is no implementation: provide your own module with these exports to wire the UI up.
// Modified for notes-app on 2026-11-30: AI-related declarations removed.
import JoplinDatabase, { TableField } from './JoplinDatabase';
import { LoadOptions, SaveOptions } from './models/utils/types';
import ActionLogger from './utils/ActionLogger';
import { BaseItemEntity, SqlQuery } from './services/database/types';
export declare enum ModelType {
    Note = 1,
    Folder = 2,
    Setting = 3,
    Resource = 4,
    Tag = 5,
    NoteTag = 6,
    Search = 7,
    Alarm = 8,
    MasterKey = 9,
    ItemChange = 10,
    NoteResource = 11,
    ResourceLocalState = 12,
    Revision = 13,
    Migration = 14,
    SmartFilter = 15,
    Command = 16,
    ConflictNoteState = 18
}
export interface SearchOptions {
    fields?: string | string[];
    conditions?: string[];
    conditionsParams?: (string | number | boolean)[];
    titlePattern?: string;
    limit?: number;
    order?: {
        by: string;
        dir: string;
    }[];
}
export interface DeleteOptions {
    idFieldName?: string;
    changeSource?: number;
    deleteChildren?: boolean;
    trackDeleted?: boolean;
    disableReadOnlyCheck?: boolean;
    sourceDescription?: string | ActionLogger;
    toTrash?: boolean;
    toTrashParentId?: string;
}
declare class BaseModel {
    static typeEnum_: [string, ModelType][];
    private static uuidGenerator;
    static TYPE_NOTE: ModelType;
    static TYPE_FOLDER: ModelType;
    static TYPE_SETTING: ModelType;
    static TYPE_RESOURCE: ModelType;
    static TYPE_TAG: ModelType;
    static TYPE_NOTE_TAG: ModelType;
    static TYPE_SEARCH: ModelType;
    static TYPE_ALARM: ModelType;
    static TYPE_MASTER_KEY: ModelType;
    static TYPE_ITEM_CHANGE: ModelType;
    static TYPE_NOTE_RESOURCE: ModelType;
    static TYPE_RESOURCE_LOCAL_STATE: ModelType;
    static TYPE_REVISION: ModelType;
    static TYPE_MIGRATION: ModelType;
    static TYPE_SMART_FILTER: ModelType;
    static TYPE_COMMAND: ModelType;
    static TYPE_CONFLICT_NOTE_STATE: ModelType;
    static dispatch: Function;
    private static saveMutexes_;
    private static db_;
    static modelType(): ModelType;
    static tableName(): string;
    static setDb(db: JoplinDatabase): void;
    static addModelMd(model: any): any;
    static logger(): import("@joplin/utils/Logger").default;
    static useUuid(): boolean;
    static byId(items: any[], id: string): any;
    static defaultValues(fieldNames: string[]): Record<string, unknown>;
    static modelIndexById(items: any[], id: string): number;
    static modelsByIds<T extends BaseItemEntity>(items: T[], ids: string[]): T[];
    static idsEqual(id1: string, id2: string): boolean;
    static modelTypeToName(type: number): string;
    static modelNameToType(name: string): ModelType;
    static hasField(name: string): boolean;
    static fieldNames(withPrefix?: string | boolean): any[];
    static fieldType(name: string, defaultValue?: number): number;
    static fields(): TableField[];
    static removeUnknownFields(model: any): any;
    static new(): any;
    static modOptions(options: any): any;
    static count(options?: {
        where?: string;
    }): Promise<number>;
    static load(id: string, options?: LoadOptions): Promise<any>;
    static shortId(id: string): string;
    static loadByPartialId(partialId: string): Promise<any[]>;
    static applySqlOptions(options: LoadOptions, sql: string, params?: (string | number | boolean)[]): {
        sql: string;
        params: (string | number | boolean)[];
    };
    static allIds(options?: LoadOptions): Promise<string[]>;
    static all(options?: LoadOptions): Promise<any[]>;
    static escapeIdsForSql(ids: string[]): string;
    static byIds(ids: string[], options?: LoadOptions): Promise<any[]>;
    static search(options?: SearchOptions): Promise<any[]>;
    static modelSelectOne(sqlOrSqlQuery: string | SqlQuery, params?: (string | number | boolean)[]): Promise<any>;
    static modelSelectAll<T = any>(sqlOrSqlQuery: string | SqlQuery, params?: (string | number | boolean)[]): Promise<T[]>;
    protected static selectFields(options: LoadOptions): string;
    static loadByField(fieldName: string, fieldValue: string | number | boolean, options?: LoadOptions): Promise<any>;
    static loadByFields(fields: Record<string, string | number | boolean>, options?: LoadOptions): Promise<any>;
    static loadByTitle(fieldValue: string): Promise<any>;
    static diffObjects(oldModel: any, newModel: any): Record<string, unknown>;
    static diffObjectsFields(oldModel: any, newModel: any): any[];
    static modelsAreSame(oldModel: any, newModel: any): boolean;
    static saveMutex(modelOrId: string | {
        id?: string;
    } | null): {
        acquire: () => Promise<() => void>;
    };
    static releaseSaveMutex(modelOrId: string | {
        id?: string;
    } | null, release: () => void): void;
    static saveQuery(o: any, options: any): any;
    static userSideValidation(o: Record<string, unknown>): void;
    static save(o: any, options?: SaveOptions): Promise<any>;
    static isNew(object: {
        id?: string;
    }, options: {
        isNew?: boolean | 'auto';
    }): boolean;
    static filterArray(models: any[]): any[];
    static filter(model: any): any;
    static delete(id: string, options?: DeleteOptions): Promise<any>;
    static batchDelete(ids: string[], options?: DeleteOptions): Promise<void>;
    static db(): JoplinDatabase;
    static generateUuid(): string;
    static setIdGenerator(generator: () => string): () => string;
}
export default BaseModel;
