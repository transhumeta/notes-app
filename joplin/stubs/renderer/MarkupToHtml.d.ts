// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/renderer/MarkupToHtml.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { ExtraRendererRule } from './MdToHtml';
import { Options as NoteStyleOptions } from './noteStyle';
import { FsDriver, MarkupLanguage, MarkupToHtmlConverter, OptionsResourceModel, RenderOptions, RenderResult, RendererTheme } from './types';
export interface PluginOptions {
    [id: string]: {
        enabled: boolean;
    };
}
export interface Options {
    isSafeMode?: boolean;
    ResourceModel?: OptionsResourceModel;
    customCss?: string;
    extraRendererRules?: ExtraRendererRule[];
    resourceBaseUrl?: string;
    pluginOptions?: PluginOptions;
    tempDir?: string;
    fsDriver?: FsDriver;
}
export default class MarkupToHtml implements MarkupToHtmlConverter {
    static MARKUP_LANGUAGE_MARKDOWN: number;
    static MARKUP_LANGUAGE_HTML: number;
    private renderers_;
    private options_;
    private rawMarkdownIt_;
    constructor(options?: Options);
    private renderer;
    stripMarkup(markupLanguage: MarkupLanguage, markup: string, options?: {
        collapseWhiteSpaces?: boolean;
    }): string;
    clearCache(markupLanguage: MarkupLanguage): void;
    render(markupLanguage: MarkupLanguage, markup: string, theme: RendererTheme, options: RenderOptions): Promise<RenderResult>;
    allAssets(markupLanguage: MarkupLanguage, theme: RendererTheme, noteStyleOptions?: NoteStyleOptions): Promise<import("./types").RenderResultPluginAsset[]>;
}
