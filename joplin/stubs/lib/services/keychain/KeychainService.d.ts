// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/keychain/KeychainService.
// There is no implementation: provide your own module with these exports to wire the UI up.
import KeychainServiceDriverBase from './KeychainServiceDriverBase';
import BaseService from '../BaseService';
export default class KeychainService extends BaseService {
    private drivers_;
    private keysNeedingMigration_;
    private static instance_;
    private enabled_;
    private readOnly_;
    static instance(): KeychainService;
    initialize(drivers: KeychainServiceDriverBase[]): Promise<void>;
    get enabled(): boolean;
    set enabled(v: boolean);
    get readOnly(): boolean;
    set readOnly(v: boolean);
    setPassword(name: string, password: string): Promise<boolean>;
    password(name: string): Promise<string>;
    deletePassword(name: string): Promise<void>;
    detectIfKeychainSupported(): Promise<void>;
}
