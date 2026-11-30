// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/renderer/utils.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { ItemIdToUrlHandler, OptionsResourceModel, ResourceInfo, ResourceInfos } from './types';
export declare const getAttr: (attrs: [string, string][], name: string, defaultValue?: string) => string;
export declare const notDownloadedResource: () => string;
export declare const notDownloadedImage: () => string;
export declare const notDownloadedFile: () => string;
export declare const errorImage: () => string;
export declare const loaderImage: () => string;
export declare const resourceStatusImage: (status: string) => string;
export declare const resourceStatusFile: (status: string) => string;
export declare const resourceStatusIndex: (status: string) => 0 | 1 | -1 | 10 | 2;
export declare const resourceStatusName: (index: number) => "error" | "ready" | "notDownloaded" | "downloading" | "encrypted";
export declare const resourceStatus: (ResourceModel: OptionsResourceModel, resourceInfo: ResourceInfo) => string;
type ImageMarkupData = {
    src: string;
    alt: string;
    title: string;
} | {
    src: string;
    before: string;
    after: string;
};
export declare const imageReplacement: (ResourceModel: OptionsResourceModel, markup: ImageMarkupData, resources: ResourceInfos, resourceBaseUrl: string, itemIdToUrl?: ItemIdToUrlHandler) => string | {
    'data-resource-id': string;
    src: string;
};
export declare const longPressDelay = 500;
export {};
