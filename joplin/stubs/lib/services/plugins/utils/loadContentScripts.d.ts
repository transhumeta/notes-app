// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/plugins/utils/loadContentScripts.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { PluginStates } from '../reducer';
export interface ExtraContentScript {
    id: string;
    module: any;
    assetPath: string;
    pluginId: string;
}
export declare function contentScriptsToRendererRules(plugins: PluginStates): ExtraContentScript[];
export declare function contentScriptsToCodeMirrorPlugin(plugins: PluginStates): ExtraContentScript[];
