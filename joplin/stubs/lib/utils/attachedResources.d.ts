// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/utils/attachedResources.
// There is no implementation: provide your own module with these exports to wire the UI up.
import ResourceLocalState from '../models/ResourceLocalState';
import { ResourceEntity } from '../services/database/types';
export declare function clearResourceCache(): void;
interface AttachedResource {
    item: ResourceEntity;
    localState: ResourceLocalState;
}
export interface AttachedResources {
    [id: string]: AttachedResource;
}
export default function attachedResources(noteBody: string): Promise<AttachedResources>;
export {};
