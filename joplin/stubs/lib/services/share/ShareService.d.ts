// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/share/ShareService.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { Store } from 'redux';
import JoplinServerApi from '../../JoplinServerApi';
import { FolderEntity, NoteEntity } from '../database/types';
import EncryptionService from '../e2ee/EncryptionService';
import { PublicPrivateKeyPair } from '../e2ee/ppk/ppk';
import { MasterKeyEntity } from '../e2ee/types';
import { ShareInvitation, SharePermissions, State, StateShare } from './reducer';
export interface ApiShare {
    id: string;
    master_key_id: string;
    folder_id?: string;
    note_id?: string;
    type?: number;
}
export interface ApiTeamUsers {
    items: {
        email: string;
    }[];
    has_more: boolean;
}
interface AddShareRecipientOptions {
    shareId: string;
    masterKeyId: string;
    recipientEmail: string;
    permissions: SharePermissions;
    publicKey: PublicPrivateKeyPair | '' | undefined;
}
export type UserPublicKeyResponse = PublicPrivateKeyPair | '';
export declare enum PublicKeyStatus {
    Unknown = 0,
    Seen = 1,
    Confirmed = 2,
    Changed = 3
}
export default class ShareService {
    private static instance_;
    private api_;
    private store_;
    private encryptionService_;
    private initialized_;
    static instance(): ShareService;
    initialize(store: Store<unknown>, encryptionService: EncryptionService, api?: JoplinServerApi): void;
    get enabled(): boolean;
    private get store();
    get state(): State;
    get userId(): string;
    private api;
    shareFolder(folderId: string): Promise<ApiShare>;
    unshareFolder(folderId: string): Promise<void>;
    leaveSharedFolder(folderId: string, folderShareUserId?: string): Promise<void>;
    checkShareConsistency(): Promise<void>;
    shareNote(noteId: string, recursive: boolean): Promise<StateShare>;
    publishFolder(folderId: string): Promise<StateShare>;
    unpublishFolder(folderId: string): Promise<void>;
    unshareNote(noteId: string): Promise<void>;
    shareUrl(userId: string, share: StateShare): string;
    folderShare(folderId: string): StateShare;
    isSharedFolderOwner(folderId: string, userId?: string): boolean;
    get shares(): StateShare[];
    get shareLinkNoteIds(): string[];
    get shareInvitations(): ShareInvitation[];
    userPublicKey(userEmail: string): Promise<UserPublicKeyResponse>;
    private loadRecipientKeyHistory_;
    private saveRecipientKeyHistory_;
    hasPreviousPublicKey(email: string): Promise<boolean>;
    markPublicKeyAsSeen_(email: string, ppk: PublicPrivateKeyPair): Promise<void>;
    markPublicKeyAsConfirmed(email: string, ppk: PublicPrivateKeyPair): Promise<void>;
    publicKeyStatus(email: string, ppk: UserPublicKeyResponse): Promise<PublicKeyStatus>;
    addShareRecipient({ shareId, masterKeyId, recipientEmail, permissions, publicKey }: AddShareRecipientOptions): Promise<any>;
    deleteShareRecipient(shareUserId: string): Promise<void>;
    deleteShare(shareId: string): Promise<void>;
    isPublished(item: NoteEntity | FolderEntity, shares: StateShare[]): Promise<boolean>;
    private loadSharesByItem;
    private shareMasterKeyIdCache_;
    private loadShares;
    private loadShareUsers;
    loadTeamUsers(teamId: string, userEmailSearch: string): Promise<ApiTeamUsers>;
    private loadShareInvitations;
    setProcessingShareInvitationResponse(v: boolean): void;
    setPermissions(shareId: string, shareUserId: string, permissions: SharePermissions): Promise<void>;
    respondInvitation(shareUserId: string, share: StateShare, masterKey: MasterKeyEntity, accept: boolean): Promise<void>;
    refreshShareInvitations(): Promise<void>;
    shareById(id: string): Promise<StateShare>;
    sharesByIds(ids: string[]): Promise<Record<string, StateShare>>;
    refreshShares(): Promise<StateShare[]>;
    refreshShareUsers(shareId: string): Promise<void>;
    private updateNoLongerSharedItems;
    maintenance(): Promise<void>;
}
export {};
