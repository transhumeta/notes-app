// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/trash/index.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { FolderEntity, FolderIcon, FolderIconType, NoteEntity } from '../database/types';
import getTrashFolderId from './getTrashFolderId';
export declare const getDisplayParentId: (item: FolderEntity | NoteEntity, originalItemParent: FolderEntity) => string;
export declare const getDisplayParentTitle: (item: FolderEntity | NoteEntity, originalItemParent: FolderEntity) => string;
export declare const getTrashFolderTitle: () => string;
export declare const getTrashFolder: () => FolderEntity;
export declare const getTrashFolderIcon: (type: FolderIconType) => FolderIcon;
export declare const itemIsInTrash: (item: FolderEntity | NoteEntity) => boolean;
export declare const getRestoreFolder: () => Promise<FolderEntity>;
export { getTrashFolderId };
