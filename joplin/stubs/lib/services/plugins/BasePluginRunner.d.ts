// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/plugins/BasePluginRunner.
// There is no implementation: provide your own module with these exports to wire the UI up.
import Plugin from './Plugin';
import BaseService from '../BaseService';
import Global from './api/Global';
export default abstract class BasePluginRunner extends BaseService {
    private callStats_;
    run(plugin: Plugin, sandbox: Global): Promise<void>;
    stop(plugin: Plugin): Promise<void>;
    waitForSandboxCalls(): Promise<void>;
    protected recordCallStat(pluginId: string): void;
    callStatsSummary(pluginId: string, duration: number): number[];
}
