// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/share/reducer.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { State as RootState } from '../../reducer';
import { Draft } from 'immer';
import { FolderEntity } from '../database/types';
import { MasterKeyEntity } from '../e2ee/types';
export declare enum ShareType {
    Note = 1,
    Folder = 3,
    PublishedFolder = 4
}
interface StateShareUserUser {
    id: string;
    email: string;
    full_name?: string;
}
export declare enum ShareUserStatus {
    Waiting = 0,
    Accepted = 1,
    Rejected = 2
}
export interface SharePermissions {
    can_read: number;
    can_write: number;
}
export interface StateShareUser {
    id: string;
    status: ShareUserStatus;
    user: StateShareUserUser;
    can_read: number;
    can_write: number;
}
export interface StateShare {
    id: string;
    type: number;
    folder_id: string;
    note_id: string;
    master_key_id: string;
    user?: StateShareUserUser;
}
export interface ShareInvitation {
    id: string;
    master_key: MasterKeyEntity;
    share: StateShare;
    status: ShareUserStatus;
    can_read: number;
    can_write: number;
}
export interface State {
    shares: StateShare[];
    shareUsers: Record<string, StateShareUser[]>;
    shareInvitations: ShareInvitation[];
    processingShareInvitationResponse: boolean;
}
export declare const stateRootKey = "shareService";
export declare const defaultState: State;
export declare const parseShareCache: (serialized: string) => State;
export declare function isSharedFolderOwner(state: RootState, folderId: string): boolean;
export declare function isRootSharedFolder(folder: FolderEntity): boolean;
export declare function isFolderPublished(state: RootState, folderId: string): boolean;
declare const reducer: (draftRoot: Draft<RootState>, action: any) => void;
export default reducer;
