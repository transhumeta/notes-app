// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/noteLock/NoteLockSession.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { DecryptedNoteLockKey } from './NoteLockKey';
export default class NoteLockSession {
    private noteLockKey_;
    static instance_: NoteLockSession;
    private key_;
    private lockGeneration_;
    private rotating_;
    private migrating_;
    private constructor();
    static instance(): NoteLockSession;
    static destroyInstance(): void;
    unlock(password: string): Promise<void>;
    lock(): void;
    reset(password: string): Promise<import("../e2ee/types").MasterKeyEntity>;
    setMigrating(migrating: boolean): void;
    isMigrating(): boolean;
    private lockIfKeyChanged_;
    isUnlocked(): boolean;
    decryptedKey(): DecryptedNoteLockKey;
    assertCanEncryptWith(keyId: string): void;
}
