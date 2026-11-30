// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/fs-driver-base.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { Buffer } from 'buffer';
export interface Stat {
    birthtime: Date;
    mtime: Date;
    isDirectory(): boolean;
    path: string;
    size: number;
}
export interface ReadDirStatsOptions {
    recursive?: boolean;
}
export interface RemoveOptions {
    recursive?: boolean;
}
export interface ArchiveExtractOptions {
    source: string;
    extractTo: string;
}
export interface ZipEntry {
    entryName: string;
    name: string;
}
export type FileHandle = unknown;
export interface TarOptions {
    strict?: boolean;
    portable?: boolean;
    file: string;
    cwd: string;
}
export default class FsDriverBase {
    stat(_path: string): Promise<Stat>;
    readFile(_path: string, _encoding?: string): Promise<any>;
    appendFile(_path: string, _content: string, _encoding?: string): Promise<void>;
    copy(_source: string, _dest: string): Promise<void>;
    chmod(_source: string, _mode: string | number): Promise<void>;
    mkdir(_path: string): Promise<void>;
    unlink(_path: string): Promise<void>;
    move(_source: string, _dest: string): Promise<void>;
    rename(source: string, dest: string): Promise<void>;
    readFileChunk(_handle: FileHandle, _length: number, _encoding?: string): Promise<string>;
    readFileChunkAsBuffer(handle: FileHandle, length: number): Promise<Buffer>;
    open(_path: string, _mode: string | number): Promise<FileHandle>;
    close(_handle: FileHandle): Promise<void>;
    fileAtPath(_path: string): Promise<File>;
    readDirStats(_path: string, _options?: ReadDirStatsOptions): Promise<Stat[]>;
    exists(_path: string): Promise<boolean>;
    remove(_path: string, _options?: RemoveOptions): Promise<void>;
    setTimestamp(_path: string, _timestampDate: Date): Promise<void>;
    isDirectory(path: string): Promise<boolean>;
    writeFile(_path: string, _content: string, _encoding?: string): Promise<void>;
    md5File(_path: string): Promise<string>;
    resolve(..._paths: string[]): string;
    resolveRelativePathWithinDir(baseDir: string, relativePath: string): any;
    getExternalDirectoryPath(): Promise<string | undefined>;
    getCacheDirectoryPath(): string;
    getAppDirectoryPath(): string;
    isUsingAndroidSAF(): boolean;
    appendBinaryReadableToFile(path: string, readable: {
        read(): number[] | null;
    }): Promise<void>;
    protected readDirStatsHandleRecursion_(basePath: string, stat: Stat, output: Stat[], options: ReadDirStatsOptions): Promise<Stat[]>;
    findUniqueFilename(name: string, reservedNames?: string[], markdownSafe?: boolean): Promise<string>;
    removeAllThatStartWith(dirPath: string, filenameStart: string): Promise<void>;
    waitTillExists(path: string, timeout?: number): Promise<boolean>;
    cacheCssToFile(cssStrings: string[]): Promise<{
        path: string;
        mime: string;
    }>;
    tarExtract(_options: TarOptions): Promise<void>;
    tarCreate(_options: TarOptions, _filePaths: string[]): Promise<void>;
    zipExtract(_options: ArchiveExtractOptions): Promise<ZipEntry[]>;
}
