// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/utils/path.
// There is no implementation: provide your own module with these exports to wire the UI up.
export declare function dirname(path: string): string;
export declare function basename(path: string): string;
export declare function filename(path: string, includeDir?: boolean): string;
export declare function fileExtension(path: string): string;
export declare function isHidden(path: string): boolean;
export declare function safeFileExtension(e: string, maxLength?: number | null): string;
export declare function safeFilename(e: string, maxLength?: number | null, allowSpaces?: boolean): string;
export declare function toFileProtocolPath(filePathEncode: string, os?: string | null): string;
export declare function toSystemSlashes(path: string, os?: string | null): string;
export declare function toForwardSlashes(path: string): string;
export declare function rtrimSlashes(path: string): string;
export declare function ltrimSlashes(path: string): string;
export declare function trimSlashes(path: string): string;
export declare const isUncPath: (path: string, os?: string | null) => boolean;
export declare function quotePath(path: string): string;
export declare function unquotePath(path: string): string;
export declare function extractExecutablePath(cmd: string): string;
