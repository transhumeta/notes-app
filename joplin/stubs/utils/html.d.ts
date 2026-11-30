// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/utils/html.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { Link } from './types';
export declare const htmlentities: any;
export declare const htmlentitiesDecode: any;
export declare const attributesHtml: (attr: Record<string, string>) => string;
export declare const isSelfClosingTag: (tagName: string) => boolean;
export declare const extractUrls: (html: string) => Link[];
export declare const fixAttributes: (attributes: Record<string, string>) => Record<string, string>;
