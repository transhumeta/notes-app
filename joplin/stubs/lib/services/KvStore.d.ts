// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/KvStore.
// There is no implementation: provide your own module with these exports to wire the UI up.
import JoplinDatabase from '../JoplinDatabase';
import BaseService from './BaseService';
declare enum ValueType {
    Int = 1,
    Text = 2
}
interface KvStoreKeyValue {
    key: string;
    value: any;
    type: ValueType;
}
export default class KvStore extends BaseService {
    private incMutex_;
    private db_;
    private static instance_;
    static instance(): KvStore;
    static destroyInstance(): void;
    constructor();
    setDb(v: JoplinDatabase): void;
    private db;
    private typeFromValue_;
    private formatValues_;
    private formatValue_;
    value(key: string): Promise<string | number | null>;
    setValue(key: string, value: string | number): Promise<void>;
    deleteValue(key: string): Promise<void>;
    deleteByPrefix(prefix: string): Promise<void>;
    clear(): Promise<void>;
    all(): Promise<any[]>;
    incValue(key: string, inc?: number): Promise<number>;
    searchByPrefix(prefix: string): Promise<KvStoreKeyValue[]>;
    countKeys(): Promise<any>;
}
export {};
