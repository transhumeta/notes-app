// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/sortOrder/PerFolderSortOrderService.
// There is no implementation: provide your own module with these exports to wire the UI up.
export interface SortOrder {
    field: string;
    reverse: boolean;
}
export default class PerFolderSortOrderService {
    private static previousFolderId;
    private static folderState;
    private static perFolderSortOrders;
    private static sharedSortOrder;
    static initialize(): void;
    static isSet(folderId: string): boolean;
    static get(folderId: string): SortOrder;
    static set(folderId?: string, own?: boolean): void;
    static onSortOrderChange(folderId: string): void;
    private static onFolderSelectionMayChange;
    private static getSelectedFolderId;
    private static loadPerFolderSortOrders;
    private static loadSharedSortOrder;
    private static setPerFolderSortOrder;
    private static deletePerFolderSortOrder;
    private static setSharedSortOrder;
}
