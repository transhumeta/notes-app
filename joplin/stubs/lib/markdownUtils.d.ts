// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/markdownUtils.
// There is no implementation: provide your own module with these exports to wire the UI up.
export declare enum MarkdownTableJustify {
    Left = "left",
    Center = "center",
    Right = "right"
}
export interface MarkdownTableHeader {
    name: string;
    label: string;
    labelUrl?: string;
    filter?: (content: string) => string;
    disableEscape?: boolean;
    disableHtmlEscape?: boolean;
    justify?: MarkdownTableJustify;
}
export interface MarkdownTableRow {
    [key: string]: string;
}
export interface MarkdownTable {
    header: MarkdownTableHeader[];
    rows: MarkdownTableRow[];
}
declare const markdownUtils: {
    escapeTitleText(text: string): string;
    escapeLinkUrl(url: string): string;
    escapeTableCell(text: string, escapeHtml?: boolean): string;
    escapeInlineCode(text: string): string;
    unescapeLinkUrl(url: string): string;
    prependBaseUrl(md: string, baseUrl: string): string;
    extractFileUrls(md: string, onlyType?: string): string[];
    replaceResourceUrl(md: string, urlToReplace: string, id: string): string;
    extractImageUrls(md: string): string[];
    extractPdfUrls(md: string): string[];
    olLineNumber(line: string): number;
    extractListToken(line: string): string;
    isListItem(line: string): boolean;
    isEmptyListItem(line: string): boolean;
    createMarkdownTable(headers: MarkdownTableHeader[], rows: MarkdownTableRow[]): string;
    countTableColumns(line: string): number;
    matchingTableDivider(header: string, divider: string): boolean;
    titleFromBody(body: string): string;
};
export default markdownUtils;
