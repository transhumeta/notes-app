// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/versionInfo.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { Plugins } from './services/plugins/PluginService';
export interface PackageInfo {
    name: string;
    version: string;
    description: string;
    build: {
        appId: string;
    };
    git?: {
        branch: string;
        hash: string;
    };
}
export default function versionInfo(packageInfo: PackageInfo, plugins: Plugins): {
    header: string;
    body: string;
    message: string;
};
