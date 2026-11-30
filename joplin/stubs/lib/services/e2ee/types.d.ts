// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/e2ee/types.
// There is no implementation: provide your own module with these exports to wire the UI up.
export interface MasterKeyEntity {
    id?: string | null;
    created_time?: number;
    updated_time?: number;
    source_application?: string;
    encryption_method?: number;
    checksum?: string;
    content?: string;
    type_?: number;
    enabled?: number;
    appMinVersion?: string;
    hasBeenUsed?: boolean;
}
export type KeyPairAndSize<KeyPair> = {
    keyPair: KeyPair;
    keySize: number;
};
export declare enum PublicKeyAlgorithm {
    Unknown = "unknown",
    RsaV1 = "rsa-v1",// 'rsa-pkcs1-v1.5',
    RsaV2 = "rsa-v2",// 'rsa-pkcs1-oaep-2048',
    RsaV3 = "rsa-v3"
}
export type CiphertextBuffer = Buffer<ArrayBuffer>;
export interface PublicKeyCrypto<KeyPair = any, // Depends on implementation
InputDataType = string> {
    generateKeyPair(): Promise<KeyPairAndSize<KeyPair>>;
    loadKeys(publicKey: string, privateKey: string, keySizeBits: number): Promise<KeyPair>;
    encrypt(plaintextUtf8: InputDataType, rsaKeyPair: KeyPair): Promise<CiphertextBuffer>;
    decrypt(ciphertext: CiphertextBuffer, rsaKeyPair: KeyPair): Promise<InputDataType>;
    publicKey(rsaKeyPair: KeyPair): Promise<string>;
    privateKey(rsaKeyPair: KeyPair): Promise<string>;
    maximumPlaintextLengthBytes: number | null;
}
export type PublicKeyCryptoProvider = Record<PublicKeyAlgorithm, PublicKeyCrypto>;
export interface Crypto {
    randomBytes(size: number): Promise<CryptoBuffer>;
    digest(algorithm: Digest, data: CryptoBuffer): Promise<CryptoBuffer>;
    generateNonce(nonce: CryptoBuffer): Promise<CryptoBuffer>;
    increaseNonce(nonce: CryptoBuffer): Promise<CryptoBuffer>;
    encrypt(password: string, salt: CryptoBuffer, data: CryptoBuffer, options: EncryptionParameters): Promise<EncryptionResult>;
    decrypt(password: string, data: EncryptionResult, options: EncryptionParameters): Promise<CryptoBuffer>;
    encryptString(password: string, salt: CryptoBuffer, data: string, encoding: CryptoBufferEncoding, options: EncryptionParameters): Promise<EncryptionResult>;
    bufferToString(buffer: CryptoBuffer, encoding: CryptoBufferEncoding): string;
}
export type CryptoBuffer = Uint8Array<ArrayBuffer>;
export type CryptoBufferEncoding = 'hex' | 'base64' | 'utf16le';
export declare enum Digest {
    sha1 = "SHA-1",
    sha256 = "SHA-256",
    sha384 = "SHA-384",
    sha512 = "SHA-512"
}
export declare enum CipherAlgorithm {
    AES_128_GCM = "aes-128-gcm",
    AES_192_GCM = "aes-192-gcm",
    AES_256_GCM = "aes-256-gcm"
}
export interface EncryptionResult {
    salt: string;
    iv: string;
    ct: string;
}
export interface EncryptionParameters {
    cipherAlgorithm: CipherAlgorithm;
    authTagLength: number;
    digestAlgorithm: Digest;
    keyLength: number;
    associatedData: CryptoBuffer;
    iterationCount: number;
}
