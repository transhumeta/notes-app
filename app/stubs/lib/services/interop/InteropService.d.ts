// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/interop/InteropService.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { ModuleType, FileSystemItem, ImportModuleOutputFormat, ImportOptions, ExportOptions, ImportExportResult } from './types';
import Module from './Module';
export default class InteropService {
    private defaultModules_;
    private userModules_;
    private eventEmitter_;
    private static instance_;
    private domParser_;
    private xmlSerializer_;
    static instance(): InteropService;
    constructor();
    on(eventName: string, callback: (...args: unknown[]) => void): any;
    off(eventName: string, callback: (...args: unknown[]) => void): any;
    modules(): Module[];
    registerModule(module: Module): void;
    set xmlSerializer(xmlSerializer: XMLSerializer);
    get xmlSerializer(): XMLSerializer;
    set domParser(domParser: DOMParser);
    get domParser(): DOMParser;
    findModuleByFormat(type: ModuleType, format: string, target?: FileSystemItem, outputFormat?: ImportModuleOutputFormat): any;
    private newModuleByFormat_;
    private newModuleFromPath_;
    private moduleByFileExtension_;
    import(options: ImportOptions): Promise<ImportExportResult>;
    private normalizeItemForExport;
    private decryptedNoteForExport_;
    export(options: ExportOptions): Promise<ImportExportResult>;
}
