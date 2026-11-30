// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/interop/InteropService_Importer_Base.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { ImportExportResult, ImportOptions } from './types';
import { type ImportMetadata } from './Module';
export default class InteropService_Importer_Base {
    private metadata_;
    protected sourcePath_: string;
    protected options_: ImportOptions;
    setMetadata(md: Partial<ImportMetadata>): void;
    metadata(): ImportMetadata;
    init(sourcePath: string, options: ImportOptions): Promise<void>;
    exec(_result: ImportExportResult): Promise<ImportExportResult>;
    protected temporaryDirectory_(createIt: boolean): Promise<string>;
}
