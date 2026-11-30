// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/HtmlToMd.
// There is no implementation: provide your own module with these exports to wire the UI up.
export interface ParseOptions {
    anchorNames?: string[];
    preserveImageTagsWithSize?: boolean;
    preserveNestedTables?: boolean;
    preserveTableStyles?: boolean;
    preserveColorStyles?: boolean;
    baseUrl?: string;
    disableEscapeContent?: boolean;
    convertEmbeddedPdfsToLinks?: boolean;
    tightLists?: boolean;
    collapseMultipleBlankLines?: boolean;
}
export default class HtmlToMd {
    parse(html: string | HTMLElement, options?: ParseOptions): any;
}
