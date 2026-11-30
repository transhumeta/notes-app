// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/JoplinDatabase.
// There is no implementation: provide your own module with these exports to wire the UI up.
import Database from './database';
export interface TableField {
    name: string;
    type: number;
    default?: string | number | boolean | null;
    description?: string;
}
export default class JoplinDatabase extends Database {
    static TYPE_INT: number;
    static TYPE_TEXT: number;
    static TYPE_NUMERIC: number;
    private initialized_;
    private tableFields_;
    private version_;
    private tableFieldNames_;
    private tableDescriptions_;
    private sqliteVecAvailable_;
    constructor(driver: any);
    initialized(): boolean;
    sqliteVecAvailable(): boolean;
    open(options: Record<string, unknown>): Promise<void>;
    private tryLoadSqliteVec;
    tableFieldNames(tableName: string): any[];
    tableFields(tableName: string, options?: {
        includeDescription?: boolean;
    }): TableField[];
    clearForTesting(): Promise<void>;
    createDefaultRow(tableName: string): Record<string, unknown>;
    fieldByName(tableName: string, fieldName: string): TableField;
    fieldDefaultValue(tableName: string, fieldName: string): string | number | boolean;
    fieldDescription(tableName: string, fieldName: string): string;
    private countFields;
    refreshTableFields(newVersion: number): Promise<void>;
    upgradeDatabase(fromVersion: number): Promise<number>;
    ftsEnabled(): Promise<boolean>;
    fuzzySearchEnabled(): Promise<boolean>;
    version(): number;
    initialize(): Promise<void>;
}
