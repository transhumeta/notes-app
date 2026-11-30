// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/ResourceService.
// There is no implementation: provide your own module with these exports to wire the UI up.
import BaseService from './BaseService';
export default class ResourceService extends BaseService {
    static isRunningInBackground_: boolean;
    private isIndexing_;
    private maintenanceCalls_;
    private maintenanceTimer1_;
    private maintenanceTimer2_;
    indexNoteResources(): Promise<void>;
    setAssociatedResources(noteId: string, noteBody: string): Promise<void>;
    deleteOrphanResources(expiryDelay?: number): Promise<void>;
    private static autoSetFileSize;
    static autoSetFileSizes(): Promise<void>;
    maintenance(): Promise<void>;
    static runInBackground(): void;
    cancelTimers(): Promise<unknown>;
    static instance_: ResourceService;
    static instance(): ResourceService;
}
