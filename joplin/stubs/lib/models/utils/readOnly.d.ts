// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/models/utils/readOnly.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { ModelType } from '../../BaseModel';
import { State as ShareState } from '../../services/share/reducer';
import { NoteEntity } from '../../services/database/types';
export interface ItemSlice {
    id?: string;
    share_id: string;
    deleted_time: number;
}
export declare const needsShareReadOnlyChecks: (itemType: ModelType, changeSource: number, shareState: ShareState, disableReadOnlyCheck?: boolean) => boolean;
export declare const checkIfItemsCanBeChanged: (itemType: ModelType, changeSource: number, items: ItemSlice[], shareState: ShareState) => void;
export declare const checkIfItemCanBeChanged: (itemType: ModelType, changeSource: number, item: ItemSlice, shareState: ShareState) => void;
export declare const checkIfItemCanBeAddedToFolder: (itemType: ModelType, Folder: typeof import("../Folder").default, changeSource: number, shareState: ShareState, parentId: string) => Promise<void>;
export declare const noteIsLockedInShare: (note: Pick<NoteEntity, "is_locked" | "share_id">) => boolean;
export declare const itemIsReadOnlySync: (itemType: ModelType, changeSource: number, item: ItemSlice, userId: string, shareState: ShareState, sharePermissionCheckOnly?: boolean) => boolean;
export declare const itemIsReadOnly: (BaseItem: typeof import("../BaseItem").default, itemType: ModelType, changeSource: number, itemId: string, userId: string, shareState: ShareState) => Promise<boolean>;
