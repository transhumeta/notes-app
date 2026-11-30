// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/database.
// There is no implementation: provide your own module with these exports to wire the UI up.
import Logger from '@joplin/utils/Logger';
import { SqlParams, SqlQuery, StringOrSqlQuery } from './services/database/types';
export type Row = Record<string, any>;
export default class Database {
    static TYPE_UNKNOWN: number;
    static TYPE_INT: number;
    static TYPE_TEXT: number;
    static TYPE_NUMERIC: number;
    protected debugMode_: boolean;
    private sqlQueryLogEnabled_;
    private driver_;
    private logger_;
    private logExcludedQueryTypes_;
    private batchTransactionMutex_;
    private profilingEnabled_;
    private queryId_;
    constructor(driver: any);
    setLogExcludedQueryTypes(v: string[]): void;
    sqliteErrorToJsError(error: Error & {
        code?: string;
    }, sql?: string, params?: SqlParams): any;
    setLogger(l: Logger): void;
    logger(): Logger;
    driver(): any;
    open(options: any): Promise<void>;
    close(): Promise<void>;
    escapeField(field: string): string;
    escapeFields(fields: string[] | string): string[] | string;
    escapeValues(values: string[]): string[];
    escapeFieldsToString(fields: string[] | string): string;
    tryCall(callName: string, inputSql: StringOrSqlQuery, inputParams: SqlParams): Promise<any>;
    selectOne(sql: string, params?: SqlParams): Promise<Row>;
    loadExtension(path: string): Promise<any>;
    selectAll<T = Row>(sql: string, params?: SqlParams): Promise<T[]>;
    selectAllFields(sql: string, params: SqlParams, field: string): Promise<any[]>;
    exec(sql: StringOrSqlQuery, params?: SqlParams): Promise<any>;
    transactionExecBatch(queries: StringOrSqlQuery[]): Promise<void>;
    static enumId(type: string, s: string): number;
    static enumName(type: string, id: number): "text" | "int" | "unknown" | "numeric";
    static formatValue(type: number, value: any): any;
    logQuery(sql: string, params?: SqlParams): void;
    static insertQuery(tableName: string, data: Record<string, any>): {
        sql: string;
        params: any[];
    };
    static updateQuery(tableName: string, data: Record<string, any>, where: string | Record<string, any>): {
        sql: string;
        params: any[];
    };
    alterColumnQueries(tableName: string, fields: Record<string, string>): string[];
    wrapQueries(queries: (string | SqlQuery | [string, SqlParams?])[]): any[];
    wrapQuery(sql: string | SqlQuery | [string, SqlParams?], params?: SqlParams): SqlQuery;
}
