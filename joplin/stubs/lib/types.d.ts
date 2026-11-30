// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/types.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { DownloadController } from './downloadController';
export declare enum ApplicationPlatform {
    Unknown = 0,
    Windows = 1,
    Linux = 2,
    MacOs = 3,
    Android = 4,
    Ios = 5,
    Web = 6
}
export declare enum ApplicationType {
    Unknown = 0,
    Desktop = 1,
    Mobile = 2,
    Cli = 3
}
export type DownloadHandler = Pick<DownloadController, 'handleChunk'>;
export type FetchBlobOptions = {
    path?: string;
    method?: string;
    maxRedirects?: number;
    maxRetry?: number;
    timeout?: number;
    ignoreTlsErrors?: boolean;
    headers?: Record<string, string>;
    downloadController?: DownloadHandler;
    publicNetworkOnly?: boolean;
    signal?: AbortSignal;
    overwrite?: boolean;
};
