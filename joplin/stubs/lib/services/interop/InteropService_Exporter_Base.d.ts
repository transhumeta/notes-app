// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/interop/InteropService_Exporter_Base.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { type ExportMetadata } from './Module';
import { BaseItemEntity, ResourceEntity } from '../database/types';
import { ExportOptions } from './types';
interface ItemWithTitle {
    encryption_applied?: number;
    id?: string;
    title?: string;
    type_?: number;
}
export default class InteropService_Exporter_Base {
    private context_;
    private metadata_;
    private truncatedItemWarnings_;
    init(_destDir: string, _options?: ExportOptions): Promise<void>;
    prepareForProcessingItemType(_itemType: number, _itemsToExport: BaseItemEntity[]): Promise<void>;
    processItem(_itemType: number, _item: BaseItemEntity): Promise<void>;
    processResource(_resource: ResourceEntity, _filePath: string): Promise<void>;
    close(): Promise<void>;
    setMetadata(md: ExportMetadata): void;
    metadata(): ExportMetadata;
    updateContext(context: object): void;
    context(): any;
    protected addTitleTruncationWarning_(item: ItemWithTitle, exportedFilename: string): void;
    protected temporaryDirectory_(createIt: boolean): Promise<string>;
}
export {};
