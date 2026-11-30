// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/synchronizer/utils/types.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { RemoteItem } from '../../../file-api';
export declare enum Dirnames {
    Locks = "locks",
    Resources = ".resource",
    Temp = "temp"
}
export declare enum SyncAction {
    ItemConflict = "itemConflict",
    NoteConflict = "noteConflict",
    ResourceConflict = "resourceConflict",
    CreateRemote = "createRemote",
    UpdateRemote = "updateRemote",
    DeleteRemote = "deleteRemote",
    CreateLocal = "createLocal",
    UpdateLocal = "updateLocal",
    DeleteLocal = "deleteLocal"
}
export type LogSyncOperationFunction = (action: SyncAction, local?: {
    id?: string;
    path?: string;
    type_?: number;
}, remote?: RemoteItem, message?: string, actionCount?: number) => void;
export type ApiCallFunction = (fnName: string, ...args: any[]) => Promise<any>;
export declare const conflictActions: SyncAction[];
