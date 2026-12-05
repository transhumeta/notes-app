// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/plugins/utils/types.
// There is no implementation: provide your own module with these exports to wire the UI up.
export declare enum PluginPermission {
    Model = "model"
}
export interface Image {
    src: string;
    label: string;
}
export interface Icons {
    16?: string;
    32?: string;
    48?: string;
    128?: string;
}
export interface PluginManifest {
    manifest_version: number;
    id: string;
    name: string;
    version: string;
    app_min_version: string;
    app_min_version_mobile?: string;
    platforms?: string[];
    author?: string;
    description?: string;
    homepage_url?: string;
    repository_url?: string;
    keywords?: string[];
    categories?: string[];
    screenshots?: Image[];
    permissions?: PluginPermission[];
    icons?: Icons;
    promo_tile?: Image;
    _package_hash?: string;
    _publish_hash?: string;
    _publish_commit?: string;
    _npm_package_name?: string;
    _obsolete?: boolean;
    _recommended?: boolean;
    _blocked_versions?: string[];
}
