// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/plugins/BasePlatformImplementation.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { VersionInfo } from './api/types';
import { Implementation as ImagingImplementation } from './api/JoplinImaging';
export interface ShowOpenDialogOptions {
    filters?: {
        name: string;
        extensions: string[];
    }[];
    properties?: string[];
}
export interface JoplinViewsDialogs {
    showMessageBox(message: string): Promise<number>;
    showOpenDialog(options: ShowOpenDialogOptions): Promise<string[] | null>;
}
export interface JoplinViews {
    dialogs: JoplinViewsDialogs;
}
export interface Joplin {
    views: JoplinViews;
}
export default class BasePlatformImplementation {
    get versionInfo(): VersionInfo;
    get clipboard(): unknown;
    get nativeImage(): unknown;
    registerComponent(_name: string, _component: unknown): void;
    unregisterComponent(_name: string): void;
    get joplin(): Joplin;
    get imaging(): ImagingImplementation;
}
