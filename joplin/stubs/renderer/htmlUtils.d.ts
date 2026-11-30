// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/renderer/htmlUtils.
// There is no implementation: provide your own module with these exports to wire the UI up.
interface SanitizeHtmlOptions {
    addNoMdConvClass?: boolean;
    allowedFilePrefixes?: string[];
}
export declare const attributesHtml: (attr: Record<string, string>) => string;
export declare const isSelfClosingTag: (tagName: string) => boolean;
type ProcessImageResult = {
    type: 'replaceElement';
    html: string;
} | {
    type: 'replaceSource';
    src: string;
} | {
    type: 'setAttributes';
    attrs: Record<string, string>;
};
interface ProcessImageEvent {
    src: string;
    before: string;
    after: string;
}
type ProcessImageCallback = (data: ProcessImageEvent) => ProcessImageResult;
export interface ProcessAnchorTagsEvent {
    href: string | undefined;
}
export type ProcessAnchorTagsAction = {
    type: 'replaceElement';
    html: string;
} | {
    type: 'replaceSource';
    href: string;
} | {
    type: 'setAttributes';
    attrs: Record<string, string>;
};
type ProcessAnchorTagsCallback = (event: ProcessAnchorTagsEvent) => ProcessAnchorTagsAction | null;
declare class HtmlUtils {
    processImageTags(html: string, callback: ProcessImageCallback): string;
    processAnchorTags(html: string, callback: ProcessAnchorTagsCallback): string;
    stripHtml(html: string): string;
    private isAcceptedUrl;
    sanitizeHtml(html: string, options?: SanitizeHtmlOptions): string;
}
export declare const extractHtmlBody: (html: string) => string;
export declare const removeWrappingParagraphAndTrailingEmptyElements: (html: string) => string;
export declare const htmlDocIsImageOnly: (html: string) => boolean;
declare const _default: HtmlUtils;
export default _default;
