// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/interop/types.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { FolderEntity } from '../database/types';
import { PluginStates } from '../plugins/reducer';
import { MasterKeyEntity } from '../e2ee/types';
import { DecryptedNoteLockKey } from '../noteLock/NoteLockKey';
export interface CustomImportContext {
    sourcePath: string;
    options: ImportOptions;
    warnings: string[];
}
export interface CustomExportContext {
    destPath: string;
    options: ExportOptions;
}
export declare enum ModuleType {
    Importer = "importer",
    Exporter = "exporter"
}
export declare enum FileSystemItem {
    File = "file",
    Directory = "directory"
}
export declare enum ImportModuleOutputFormat {
    Markdown = "md",
    Html = "html"
}
export declare enum ExportModuleOutputFormat {
    Enex = "enex",
    Html = "html",
    Jex = "jex",
    Markdown = "md",
    MarkdownFrontMatter = "md_frontmatter",
    Memory = "memory",
    Pdf = "pdf",
    Raw = "raw"
}
export interface ImportOptions {
    path?: string;
    format?: string;
    destinationFolderId?: string;
    destinationFolder?: FolderEntity;
    outputFormat?: ImportModuleOutputFormat;
    onProgress?: (progressState: any, progress?: any) => void;
    onError?: (error: Error) => void;
    domParser?: DOMParser;
    xmlSerializer?: XMLSerializer;
    defaultFolderTitle?: string;
    onNoteLockKey?: (key: MasterKeyEntity) => Promise<DecryptedNoteLockKey | null>;
}
export declare enum ExportProgressState {
    QueuingItems = 0,
    Exporting = 1,
    Closing = 2
}
export type OnExportProgressCallback = (status: ExportProgressState, progress: number) => void;
export interface ExportOptions {
    format?: ExportModuleOutputFormat;
    path?: string;
    sourceFolderIds?: string[];
    sourceNoteIds?: string[];
    target?: FileSystemItem;
    includeConflicts?: boolean;
    plugins?: PluginStates;
    customCss?: string;
    packIntoSingleFile?: boolean;
    shouldEmbedOnlyImages?: boolean;
    skipLockedNotes?: boolean;
    decryptLockedNotes?: boolean;
    onProgress?: OnExportProgressCallback;
}
export interface ImportExportResult {
    warnings: string[];
}
export interface MdFrontMatterExport {
    'title'?: string;
    'source'?: string;
    'author'?: string;
    'latitude'?: number;
    'longitude'?: number;
    'altitude'?: number;
    'completed?'?: string;
    'due'?: string;
    'updated'?: string;
    'created'?: string;
    'tags'?: string[];
}
