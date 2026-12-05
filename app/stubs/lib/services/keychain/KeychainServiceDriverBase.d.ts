// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/keychain/KeychainServiceDriverBase.
// There is no implementation: provide your own module with these exports to wire the UI up.
declare abstract class KeychainServiceDriverBase {
    private appId_;
    private clientId_;
    constructor(appId: string, clientId: string);
    get appId(): string;
    get clientId(): string;
    abstract readonly driverId: string;
    abstract supported(): Promise<boolean>;
    abstract setPassword(name: string, password: string): Promise<boolean>;
    abstract setPassword(name: string, password: string): Promise<boolean>;
    abstract password(name: string): Promise<string>;
    abstract deletePassword(name: string): Promise<void>;
}
export default KeychainServiceDriverBase;
