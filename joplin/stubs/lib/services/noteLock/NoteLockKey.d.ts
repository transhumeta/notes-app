// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/noteLock/NoteLockKey.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { MasterKeyEntity } from '../e2ee/types';
export interface DecryptedNoteLockKey {
    id: string;
    plainText: string;
}
export declare const noteLockKeyFileName = "note_lock_key.json";
export default class NoteLockKey {
    private encryptionService_;
    static instance_: NoteLockKey;
    private constructor();
    static instance(): NoteLockKey;
    static destroyInstance(): void;
    load(): MasterKeyEntity;
    save(o: MasterKeyEntity): MasterKeyEntity;
    create(password: string): Promise<MasterKeyEntity>;
    reset(password: string): Promise<MasterKeyEntity>;
    changePassword(currentPassword: string, newPassword: string): Promise<MasterKeyEntity>;
    needsUpgrade(): boolean;
    upgrade(password: string): Promise<MasterKeyEntity>;
    decrypt(password: string, key?: MasterKeyEntity): Promise<DecryptedNoteLockKey>;
}
