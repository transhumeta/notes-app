// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/urlUtils.
// There is no implementation: provide your own module with these exports to wire the UI up.
export declare const hash: (url: string) => string;
export declare const urlWithoutPath: (url: string) => string;
export declare const urlProtocol: (url: string) => any;
export declare const prependBaseUrl: (url: string, baseUrl: string) => string;
export declare const isResourceUrl: (url: string) => boolean;
export declare const parseResourceUrl: (url: string) => {
    itemId: string;
    hash: string;
};
export declare const fileUrlToResourceUrl: (fileUrl: string, resourceDir: string, os?: string | null) => string;
export declare const extractResourceUrls: (text: string) => any[];
export declare const objectToQueryString: (query: Record<string, string>) => string;
