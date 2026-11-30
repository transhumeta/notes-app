// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/models/settings/FileHandler.
// There is no implementation: provide your own module with these exports to wire the UI up.
export type SettingValues = Record<string, unknown>;
export interface FileHandlerOptions {
    overwrite?: boolean;
}
export default class FileHandler {
    private filePath_;
    private valueJsonCache_;
    private parsedJsonCache_;
    constructor(filePath: string);
    load(): Promise<SettingValues>;
    save(values: SettingValues, options?: FileHandlerOptions): Promise<void>;
}
