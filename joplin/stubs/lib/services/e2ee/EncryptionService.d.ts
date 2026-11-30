// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/e2ee/EncryptionService.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { MasterKeyEntity } from './types';
export declare function isValidHeaderIdentifier(id: string, ignoreTooLongLength?: boolean, isNoteLock?: boolean): boolean;
export declare function isValidNoteLockHeader(text: string): boolean;
interface DecryptedMasterKey {
    updatedTime: number;
    plainText: string;
}
export interface EncryptionCustomHandler<Context = unknown> {
    context?: Context;
    encrypt(context: Context, hexaBytes: string, password: string): Promise<string>;
    decrypt(context: Context, data: string, password: string): Promise<string>;
}
export declare enum EncryptionMethod {
    SJCL = 1,
    SJCL2 = 2,
    SJCL3 = 3,
    SJCL4 = 4,
    SJCL1a = 5,
    Custom = 6,
    SJCL1b = 7,
    KeyV1 = 8,
    FileV1 = 9,
    StringV1 = 10,
    StringKeyV1 = 11
}
export interface EncryptOptions {
    encryptionMethod?: EncryptionMethod;
    onProgress?: (event: {
        doneSize: number;
    }) => void;
    encryptionHandler?: EncryptionCustomHandler;
    masterKeyId?: string;
    decryptedMasterKey?: string;
    isNoteLock?: boolean;
}
type GetPasswordCallback = () => string | Promise<string>;
export default class EncryptionService {
    static instance_: EncryptionService;
    static fsDriver_: any;
    private encryptedMasterKeys_;
    private decryptedMasterKeys_;
    defaultEncryptionMethod_: EncryptionMethod;
    defaultFileEncryptionMethod_: EncryptionMethod;
    private defaultMasterKeyEncryptionMethod_;
    private encryptionNonce_;
    private headerTemplates_;
    constructor();
    static instance(): EncryptionService;
    get defaultMasterKeyEncryptionMethod(): EncryptionMethod;
    loadedMasterKeysCount(): number;
    chunkSize(method: EncryptionMethod): number;
    defaultEncryptionMethod(): EncryptionMethod;
    defaultFileEncryptionMethod(): EncryptionMethod;
    setActiveMasterKeyId(id: string): void;
    activeMasterKeyId(): string;
    isMasterKeyLoaded(masterKey: MasterKeyEntity): boolean;
    loadMasterKey(model: MasterKeyEntity, getPassword: string | GetPasswordCallback, makeActive?: boolean): Promise<void>;
    unloadMasterKey(model: MasterKeyEntity): void;
    loadedMasterKey(id: string): Promise<DecryptedMasterKey>;
    loadedMasterKeyIds(): string[];
    fsDriver(): any;
    sha256(string: string): any;
    generateApiToken(): Promise<string>;
    private randomHexString;
    masterKeysThatNeedUpgrading(masterKeys: MasterKeyEntity[]): MasterKeyEntity[];
    reencryptMasterKey(model: MasterKeyEntity, decryptionPassword: string, encryptionPassword: string, decryptOptions?: EncryptOptions, encryptOptions?: EncryptOptions): Promise<MasterKeyEntity>;
    encryptMasterKeyContent(encryptionMethod: EncryptionMethod, hexaBytes: string, password: string, options?: EncryptOptions): Promise<MasterKeyEntity>;
    private generateMasterKeyContent_;
    generateMasterKey(password: string, options?: EncryptOptions): Promise<MasterKeyEntity>;
    decryptMasterKeyContent(model: MasterKeyEntity, password: string, options?: EncryptOptions): Promise<string>;
    checkMasterKeyPassword(model: MasterKeyEntity, password: string): Promise<boolean>;
    private wrapSjclError;
    encrypt(method: EncryptionMethod, key: string, plainText: string): Promise<string>;
    decrypt(method: EncryptionMethod, key: string, cipherText: string): Promise<string>;
    private encryptAbstract_;
    private decryptAbstract_;
    private masterKeyPlainText_;
    private stringReader_;
    private stringWriter_;
    private fileReader_;
    private fileWriter_;
    encryptString(plainText: string, options?: EncryptOptions): Promise<string>;
    decryptString(cipherText: string, options?: EncryptOptions): Promise<string>;
    encryptFile(srcPath: string, destPath: string, options?: EncryptOptions): Promise<void>;
    decryptFile(srcPath: string, destPath: string, options?: EncryptOptions): Promise<void>;
    headerTemplate(version: number): {
        fields: (string | number)[][];
    };
    encodeHeader_(header: {
        encryptionMethod: number;
        masterKeyId: string;
    }, isNoteLock: boolean): string;
    decodeHeaderString(cipherText: string, isNoteLock?: boolean): Promise<Record<string, string | number>>;
    private decodeHeaderSource_;
    decodeHeaderBytes_(headerHexaBytes: string, isNoteLock: boolean): Record<string, string | number>;
    private isValidSjclEncryptionMethod;
    itemIsEncrypted(item: {
        encryption_applied?: number | boolean;
        encryption_cipher_text?: string;
        type_?: number;
    }): Promise<boolean>;
    fileIsEncrypted(path: string): Promise<boolean>;
}
export {};
