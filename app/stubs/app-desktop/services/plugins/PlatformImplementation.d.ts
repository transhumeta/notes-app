// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/app-desktop/services/plugins/PlatformImplementation.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { VersionInfo } from '@joplin/lib/services/plugins/api/types';
import BasePlatformImplementation, { Joplin } from '@joplin/lib/services/plugins/BasePlatformImplementation';
import { Implementation as ImagingImplementation } from '@joplin/lib/services/plugins/api/JoplinImaging';
export default class PlatformImplementation extends BasePlatformImplementation {
    private static instance_;
    private joplin_;
    private components_;
    static instance(): PlatformImplementation;
    get versionInfo(): VersionInfo;
    get clipboard(): any;
    get nativeImage(): any;
    constructor();
    registerComponent(name: string, component: unknown): void;
    unregisterComponent(name: string): void;
    get joplin(): Joplin;
    get imaging(): ImagingImplementation;
}
