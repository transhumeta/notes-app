// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/renderer/InMemoryCache.
// There is no implementation: provide your own module with these exports to wire the UI up.
export default class Cache {
    private maxRecords_;
    private records_;
    private expirableKeys_;
    private recordKeyHistory_;
    constructor(maxRecords?: number);
    private checkExpiredRecords;
    value(key: string, defaultValue?: any): any;
    setValue(key: string, value: any, ttl?: number): void;
}
