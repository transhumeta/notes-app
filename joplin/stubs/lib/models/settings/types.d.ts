// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/models/settings/types.
// There is no implementation: provide your own module with these exports to wire the UI up.
import type { BuiltInMetadataValues } from './builtInMetadata';
export declare enum SettingItemType {
    Int = 1,
    String = 2,
    Bool = 3,
    Array = 4,
    Object = 5,
    Button = 6
}
export declare enum SettingItemSubType {
    FilePathAndArgs = "file_path_and_args",
    FilePath = "file_path",// Not supported on mobile!
    DirectoryPath = "directory_path",// Not supported on mobile!
    FontFamily = "font_family",
    MonospaceFontFamily = "monospace_font_family"
}
export declare enum SettingStorage {
    Database = 1,
    File = 2
}
export declare enum SettingButtonStyle {
    Default = 0,
    Highlighted = 1
}
export interface SettingItem {
    value: unknown;
    type: SettingItemType;
    public: boolean;
    subType?: string;
    key?: string;
    isEnum?: boolean;
    section?: string;
    label?(): string;
    description?: (_appType: AppType) => string;
    options?(): any;
    optionsOrder?(): string[];
    appTypes?: AppType[];
    show?(settings: any): boolean;
    filter?(value: any): any;
    secure?: boolean;
    advanced?: boolean;
    minimum?: number;
    maximum?: number;
    step?: number;
    onClick?(): void;
    buttonStyle?: SettingButtonStyle;
    unitLabel?: (value: any) => string;
    needRestart?: boolean;
    autoSave?: boolean;
    storage?: SettingStorage;
    hideLabel?: boolean;
    isGlobal?: boolean;
}
export interface SettingItems {
    [key: string]: SettingItem;
}
export declare enum SettingSectionSource {
    Default = 1,
    Plugin = 2
}
export interface SettingSection {
    label: string;
    iconName?: string;
    description?: string;
    name?: string;
    source?: SettingSectionSource;
}
export declare enum SyncStartupOperation {
    None = 0,
    ClearLocalSyncState = 1,
    ClearLocalData = 2
}
export declare enum Env {
    Undefined = "SET_ME",
    Dev = "dev",
    Prod = "prod"
}
export declare enum AppType {
    Desktop = "desktop",
    Mobile = "mobile",
    Cli = "cli"
}
export type SettingsRecord = BuiltInMetadataValues & {
    [key: string]: unknown;
};
