// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/noteLock/NoteLockService.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { DecryptedNoteLockKey } from './NoteLockKey';
export default class NoteLockService {
    private encryptionService_;
    private keySource_;
    private assertCanEncrypt_;
    static instance_: NoteLockService;
    private constructor();
    static instance(): NoteLockService;
    static withDecryptedKey<T>(callback: (service: ScopedNoteLockService) => Promise<T>, key?: DecryptedNoteLockKey): Promise<T>;
    static destroyInstance(): void;
    private revoke_;
    encryptString(plainText: string): Promise<string>;
    decryptString(cipherText: string): Promise<string>;
    encryptFile(srcPath: string, destPath: string): Promise<void>;
    decryptFile(srcPath: string, destPath: string): Promise<void>;
    private encryptionOptions_;
}
export type ScopedNoteLockService = Pick<NoteLockService, 'encryptString' | 'encryptFile' | 'decryptString' | 'decryptFile'>;
