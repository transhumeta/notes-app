// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/models/ItemChange.
// There is no implementation: provide your own module with these exports to wire the UI up.
import BaseModel, { ModelType } from '../BaseModel';
import { ItemChangeEntity } from '../services/database/types';
export interface ChangeSinceIdOptions {
    limit?: number;
    fields?: string[];
}
interface BaseAddOptions {
    changeSource?: number | null;
    changeId?: string | null;
}
interface AddOneOptions extends BaseAddOptions {
    beforeChangeItemJson?: string | null;
}
interface AddMultiOptions extends BaseAddOptions {
    beforeChangeItemJsons?: string[] | null;
}
export default class ItemChange extends BaseModel {
    private static addChangeMutex_;
    private static saveCalls_;
    static TYPE_CREATE: number;
    static TYPE_UPDATE: number;
    static TYPE_DELETE: number;
    static SOURCE_UNSPECIFIED: number;
    static SOURCE_SYNC: number;
    static SOURCE_DECRYPTION: number;
    static SOURCE_SHARE_SERVICE: number;
    static tableName(): string;
    static modelType(): ModelType;
    static addMulti(itemType: ModelType, itemIds: string[], type: number, { changeSource, changeId, beforeChangeItemJsons }?: AddMultiOptions): Promise<void>;
    static add(itemType: ModelType, itemId: string, type: number, options?: AddOneOptions): Promise<void>;
    static lastChangeId(): Promise<any>;
    static waitForAllSaved(): Promise<unknown>;
    static deleteOldChanges(lowestChangeId: number, itemMinTtl: number): Promise<any>;
    static changesSinceId(changeId: number, options?: ChangeSinceIdOptions): Promise<ItemChangeEntity[]>;
    static itemChange(itemType: ModelType, itemId: string): Promise<ItemChangeEntity>;
    static oldNoteContent(noteId: string): Promise<string>;
    static resetOldNoteContent(noteId: string): Promise<void>;
}
export {};
