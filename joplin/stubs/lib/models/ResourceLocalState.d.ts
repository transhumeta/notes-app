// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/models/ResourceLocalState.
// There is no implementation: provide your own module with these exports to wire the UI up.
import BaseModel, { DeleteOptions } from '../BaseModel';
import { ResourceLocalStateEntity } from '../services/database/types';
export default class ResourceLocalState extends BaseModel {
    static tableName(): string;
    static modelType(): import("../BaseModel").ModelType;
    static byResourceId(resourceId: string): Promise<any>;
    static saveQueries(o: ResourceLocalStateEntity): {
        sql: string;
        params: any[];
    }[];
    static save(o: ResourceLocalStateEntity): Promise<void>;
    static batchDelete(ids: string[], options?: DeleteOptions): Promise<void>;
}
