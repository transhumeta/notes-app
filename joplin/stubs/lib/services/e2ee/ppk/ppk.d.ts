// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/e2ee/ppk/ppk.
// There is no implementation: provide your own module with these exports to wire the UI up.
import EncryptionService, { EncryptionMethod } from '../EncryptionService';
import { MasterKeyEntity, PublicKeyAlgorithm, PublicKeyCrypto, PublicKeyCryptoProvider } from '../types';
interface PrivateKey {
    encryptionMethod: EncryptionMethod;
    ciphertext: string;
}
export type PublicKey = string;
export interface PublicPrivateKeyPair {
    id: string;
    keySize: number;
    publicKey: PublicKey;
    privateKey: PrivateKey;
    createdTime: number;
}
export declare const getDefaultPpkAlgorithm: () => PublicKeyAlgorithm;
export declare const testing__setPpkMigrations_: (migrations: PublicKeyAlgorithm[]) => {
    reset: () => void;
};
export declare const setRSA: (rsa: PublicKeyCryptoProvider) => void;
export declare const rsa: (algorithm: PublicKeyAlgorithm) => PublicKeyCrypto;
type KeyPairPublicKeySlice = {
    publicKey: PublicKey;
};
export declare const getPpkAlgorithm: (ppk: KeyPairPublicKeySlice) => PublicKeyAlgorithm;
export declare const supportsPpkAlgorithm: (ppk: KeyPairPublicKeySlice) => boolean;
export declare function decryptPrivateKey(encryptionService: EncryptionService, encryptedKey: PrivateKey, password: string): Promise<string>;
export declare const generateKeyPairWithAlgorithm: (algorithm: PublicKeyAlgorithm, encryptionService: EncryptionService, password: string) => Promise<PublicPrivateKeyPair>;
export declare function generateKeyPair(encryptionService: EncryptionService, password: string): Promise<PublicPrivateKeyPair>;
export declare function pkReencryptPrivateKey(encryptionService: EncryptionService, ppk: PublicPrivateKeyPair, decryptionPassword: string, encryptionPassword: string): Promise<PublicPrivateKeyPair>;
export declare function ppkPasswordIsValid(service: EncryptionService, ppk: PublicPrivateKeyPair, password: string): Promise<boolean>;
export declare const shouldUpdatePpk: (oldPpk: PublicPrivateKeyPair) => boolean;
export declare const isPublicPrivateKeyPairValid: (service: EncryptionService, keyPair: PublicPrivateKeyPair, decryptionPassword: string) => Promise<boolean>;
export declare const ppkPublicKeyFingerprint: (ppk: PublicPrivateKeyPair) => Promise<any>;
export declare const formatPublicKeyFingerprint: (fingerprint: string) => string;
export declare function ppkGenerateMasterKey(service: EncryptionService, ppk: PublicPrivateKeyPair, password: string): Promise<MasterKeyEntity>;
export declare function ppkDecryptMasterKeyContent(service: EncryptionService, masterKey: MasterKeyEntity, ppk: PublicPrivateKeyPair, password: string): Promise<string>;
export declare function mkReencryptFromPasswordToPublicKey(service: EncryptionService, masterKey: MasterKeyEntity, decryptionPassword: string, encryptionPublicKey: PublicPrivateKeyPair): Promise<MasterKeyEntity>;
export declare function mkReencryptFromPublicKeyToPassword(service: EncryptionService, masterKey: MasterKeyEntity, decryptionPpk: PublicPrivateKeyPair, decryptionPassword: string, encryptionPassword: string): Promise<MasterKeyEntity>;
export {};
