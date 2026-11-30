// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/utils/Logger.
// There is no implementation: provide your own module with these exports to wire the UI up.
export declare enum TargetType {
    Database = "database",
    File = "file",
    Console = "console"
}
export declare enum LogLevel {
    None = 0,
    Error = 10,
    Warn = 20,
    Info = 30,
    Debug = 40
}
type FormatFunction = (level: LogLevel, targetPrefix?: string) => string;
export interface LogEntry {
    id: number;
    source: string;
    level: LogLevel;
    message: string;
    timestamp: number;
}
interface LoggerDatabase {
    selectAll<T>(sql: string, params?: unknown[]): Promise<T[]>;
    transactionExecBatch(queries: unknown[]): Promise<void>;
}
interface TargetOptions {
    level?: LogLevel;
    database?: LoggerDatabase;
    console?: Console;
    prefix?: string;
    path?: string;
    source?: string;
    format?: string | FormatFunction;
}
interface Target extends TargetOptions {
    type: TargetType;
}
interface LastEntriesOptions {
    levels?: LogLevel[];
    filter?: string;
}
export interface LoggerWrapper {
    debug: (...object: unknown[]) => void;
    info: (...object: unknown[]) => void;
    warn: (...object: unknown[]) => void;
    error: (...object: unknown[]) => void;
}
interface FsDriver {
    appendFile: (path: string, content: string, encoding: string) => Promise<void>;
}
declare class Logger {
    static LEVEL_NONE: LogLevel;
    static LEVEL_ERROR: LogLevel;
    static LEVEL_WARN: LogLevel;
    static LEVEL_INFO: LogLevel;
    static LEVEL_DEBUG: LogLevel;
    static fsDriver_: FsDriver | null;
    private static globalLogger_;
    private targets_;
    private level_;
    private lastDbCleanup_;
    private enabled_;
    static fsDriver(): FsDriver;
    get enabled(): boolean;
    set enabled(v: boolean);
    status(): string;
    static initializeGlobalLogger(logger: Logger): void;
    logFilePath(): string;
    static get globalLogger(): Logger;
    static create(prefix: string, logger?: Logger | null): LoggerWrapper;
    setLevel(level: LogLevel): LogLevel;
    level(): LogLevel;
    targets(): Target[];
    addTarget(type: TargetType, options?: TargetOptions | null): void;
    objectToString(object: unknown): string;
    objectsToString(...object: unknown[]): string;
    static databaseCreateTableSql(): string;
    lastEntries(limit?: number, options?: LastEntriesOptions | null): Promise<LogEntry[]>;
    targetLevel(target: Target): LogLevel;
    private logInfoToString;
    log(level: LogLevel, prefix: string | null, ...object: unknown[]): void;
    waitForFileWritesToComplete_(): Promise<void>;
    error(...object: unknown[]): void;
    warn(...object: unknown[]): void;
    info(...object: unknown[]): void;
    debug(...object: unknown[]): void;
    static levelStringToId(s: string): LogLevel;
    static levelIdToString(id: LogLevel): "none" | "error" | "warn" | "info" | "debug";
    static levelIds(): LogLevel[];
}
export default Logger;
