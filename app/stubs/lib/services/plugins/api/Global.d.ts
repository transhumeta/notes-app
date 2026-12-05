// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/plugins/api/Global.
// There is no implementation: provide your own module with these exports to wire the UI up.
import Plugin from '../Plugin';
import Joplin from './Joplin';
import BasePlatformImplementation from '../BasePlatformImplementation';
import type { Store } from 'redux';
/**
 * @ignore
 */
/**
 * @ignore
 */
export default class Global {
    private joplin_;
    constructor(implementation: BasePlatformImplementation, plugin: Plugin, store: Store<any>);
    get joplin(): Joplin;
    get process(): NodeJS.Process;
}
