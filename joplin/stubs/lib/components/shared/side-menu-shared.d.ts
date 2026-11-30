// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/components/shared/side-menu-shared.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { FolderEntity, TagEntity, TagsWithNoteCountEntity } from '../../services/database/types';
export type RenderFolderItem<T> = (folder: FolderEntity, hasChildren: boolean, depth: number) => T;
export type RenderTagItem<T> = (tag: TagsWithNoteCountEntity) => T;
interface FolderSelectedContext {
    selectedFolderIds: string[];
    notesParentType: string;
}
export declare const isFolderSelected: (folder: FolderEntity, context: FolderSelectedContext) => boolean;
type ItemsWithOrder<ItemType> = {
    items: ItemType[];
    order: string[];
};
interface FolderTree {
    folders: FolderEntity[];
    parentIdToChildren: Map<string, FolderEntity[]>;
    idToItem: Map<string, FolderEntity>;
}
interface RenderFoldersProps {
    folderTree: FolderTree;
    collapsedFolderIds: string[];
}
export declare const renderFolders: <T>(props: RenderFoldersProps, renderItem: RenderFolderItem<T>) => ItemsWithOrder<T>;
export declare const buildFolderTree: (folders: FolderEntity[]) => FolderTree;
interface TagSelectedContext {
    selectedTagIds: string[];
    notesParentType: string;
}
export declare const isTagSelected: (tag: TagEntity, context: TagSelectedContext) => boolean;
export declare const renderTags: <T>(unsortedTags: TagsWithNoteCountEntity[], renderItem: RenderTagItem<T>) => ItemsWithOrder<T>;
export {};
