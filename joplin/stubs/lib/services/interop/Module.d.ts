// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/interop/Module.
// There is no implementation: provide your own module with these exports to wire the UI up.
import InteropService_Exporter_Base from './InteropService_Exporter_Base';
import InteropService_Importer_Base from './InteropService_Importer_Base';
import { ExportModuleOutputFormat, ExportOptions, FileSystemItem, ImportModuleOutputFormat, ImportOptions, ModuleType } from './types';
interface BaseMetadata {
    fileExtensions: string[];
    description: string;
    isDefault: boolean;
    separatorAfter: boolean;
    supportsMobile: boolean;
    fullLabel(moduleSource?: FileSystemItem): string;
    isNoteArchive: boolean;
}
export interface ImportMetadata extends BaseMetadata {
    type: ModuleType.Importer;
    format: string;
    sources: FileSystemItem[];
    outputFormat: ImportModuleOutputFormat;
}
export interface ImportModule extends ImportMetadata {
    factory(options?: ImportOptions): InteropService_Importer_Base;
}
export interface ExportMetadata extends BaseMetadata {
    type: ModuleType.Exporter;
    format: ExportModuleOutputFormat;
    target: FileSystemItem;
}
export interface ExportModule extends ExportMetadata {
    factory(options?: ExportOptions): InteropService_Exporter_Base;
}
export declare const makeImportModule: (metadata: Partial<ImportMetadata>, factory: () => InteropService_Importer_Base) => ImportModule;
export declare const makeExportModule: (metadata: Partial<ExportMetadata>, factory: () => InteropService_Exporter_Base) => ExportModule;
type Module = ImportModule | ExportModule;
export default Module;
