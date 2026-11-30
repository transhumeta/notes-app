// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/models/utils/resourceUtils.
// There is no implementation: provide your own module with these exports to wire the UI up.
import type { ResourceEntity } from '../../services/database/types';
export declare const resourceFilename: (resource: ResourceEntity, encryptedBlob?: boolean) => string;
export declare const resourceRelativePath: (resource: ResourceEntity, relativeResourceDirPath: string, encryptedBlob?: boolean) => string;
export declare const resourceFullPath: (resource: ResourceEntity, resourceDirPath: string, encryptedBlob?: boolean) => string;
export declare const internalUrl: (resource: ResourceEntity) => string;
export declare const resourcePathToId: (path: string) => string;
export declare const isResourceUrl: (url: string) => boolean;
export declare const resourceUrlToId: (url: string) => string;
export declare const isSupportedImageMimeType: (type: string) => boolean;
