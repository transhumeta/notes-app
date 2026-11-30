// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/htmlUtils.
// There is no implementation: provide your own module with these exports to wire the UI up.
type ReplaceUrlCallback = (url: string) => string | void;
type ImageTagAction = {
    type: 'replaceSource';
    src: string;
} | {
    type: 'replaceElement';
    html: string;
} | {
    type: 'setAttributes';
    attrs: Record<string, string>;
};
type ProcessImageTagCallback = (data: {
    src: string;
}) => ImageTagAction | null | undefined;
declare class HtmlUtils {
    headAndBodyHtml(doc: Document): string;
    isSelfClosingTag(tagName: string): boolean;
    private extractUrls;
    extractImageUrls(html: string): string[];
    extractPdfUrls(html: string): string[];
    extractAnchorUrls(html: string): string[];
    extractFileUrls(html: string): string[];
    replaceResourceUrl(html: string, urlToReplace: string, id: string): string;
    replaceImageUrls(html: string, callback: ReplaceUrlCallback): string;
    replaceEmbedUrls(html: string, callback: ReplaceUrlCallback): string;
    replaceMediaUrls(html: string, callback: ReplaceUrlCallback): string;
    processImageTags(html: string, callback: ProcessImageTagCallback): string;
    prependBaseUrl(html: string, baseUrl: string): string;
    attributesHtml(attr: Record<string, string>): string;
}
declare const _default: HtmlUtils;
export default _default;
export declare function plainTextToHtml(plainText: string): string;
