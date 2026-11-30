// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/ExternalEditWatcher/utils.
// There is no implementation: provide your own module with these exports to wire the UI up.
interface ExternalBridge {
    openItem(filePath: string): void;
}
export declare const openFileWithExternalEditor: (filePath: string, bridge: ExternalBridge) => Promise<void>;
export {};
