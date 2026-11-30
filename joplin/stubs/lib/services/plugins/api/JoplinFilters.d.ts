// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/plugins/api/JoplinFilters.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { FilterHandler } from '../../../eventManager';
/**
 * @ignore
 *
 * Not sure if it's the best way to hook into the app
 * so for now disable filters.
 */
export default class JoplinFilters {
    on(name: string, callback: FilterHandler): Promise<void>;
    off(name: string, callback: FilterHandler): Promise<void>;
}
