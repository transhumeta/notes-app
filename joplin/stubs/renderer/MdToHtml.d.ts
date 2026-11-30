// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/renderer/MdToHtml.
// There is no implementation: provide your own module with these exports to wire the UI up.
import InMemoryCache from './InMemoryCache';
import { Options as NoteStyleOptions } from './noteStyle';
import { FsDriver, ItemIdToUrlHandler, MarkupRenderer, OptionsResourceModel, RenderOptions, RenderResult, RendererTheme, ResourceEntity, ResourceInfos } from './types';
import MarkdownIt = require('markdown-it');
interface RendererRule {
    install?(context: PluginContext, ruleOptions: RuleOptions): unknown;
    assets?(theme: RendererTheme): PluginAsset[];
    plugin?: MarkdownIt.PluginWithOptions;
    assetPath?: string;
    assetPathIsAbsolute?: boolean;
    pluginId?: string;
}
export interface ExtraRendererRule {
    id: string;
    module: Omit<RendererRule, 'assetPath' | 'pluginId' | 'assetPathIsAbsolute'>;
    assetPath: string;
    pluginId: string;
}
export interface Options {
    resourceBaseUrl?: string;
    ResourceModel?: OptionsResourceModel;
    pluginOptions?: Record<string, {
        enabled?: boolean;
    } & Record<string, unknown>>;
    tempDir?: string;
    fsDriver?: FsDriver;
    extraRendererRules?: ExtraRendererRule[];
    customCss?: string;
}
interface PluginAsset {
    source?: string;
    mime?: string;
    inline?: boolean;
    name?: string;
    text?: string;
}
export interface Link {
    href: string;
    resource: ResourceEntity | null;
    resourceReady: boolean;
    resourceFullPath: string;
}
interface PluginContext {
    css: Record<string, string>;
    pluginAssets: Record<string, PluginAsset[]>;
    cache: InMemoryCache;
    userData: Record<string, Record<string, unknown>>;
    currentLinks: Link[];
    pluginWasUsed: {
        mermaid: boolean;
        katex: boolean;
        abc: boolean;
    };
}
export declare enum LinkRenderingType {
    JavaScriptHandler = 1,
    HrefHandler = 2
}
export interface RuleOptions {
    context: PluginContext;
    theme: RendererTheme;
    postMessageSyntax: string;
    ResourceModel: OptionsResourceModel;
    resourceBaseUrl: string;
    resources: ResourceInfos;
    checkboxRenderingType?: number;
    checkboxDisabled?: boolean;
    highlightedKeywords?: unknown[];
    plainResourceRendering?: boolean;
    enableLongPress?: boolean;
    linkRenderingType?: LinkRenderingType;
    editPopupFiletypes?: string[];
    createEditPopupSyntax?: string;
    destroyEditPopupSyntax?: string;
    audioPlayerEnabled: boolean;
    videoPlayerEnabled: boolean;
    pdfViewerEnabled: boolean;
    useCustomPdfViewer: boolean;
    noteId?: string;
    vendorDir?: string;
    itemIdToUrl?: ItemIdToUrlHandler;
    allowedFilePrefixes?: string[];
    platformName?: string;
    showNoteLinkIcon?: boolean;
    globalSettings?: RenderOptions['globalSettings'];
    settingValue?: (key: string) => unknown;
    mapsToLine?: boolean;
}
export default class MdToHtml implements MarkupRenderer {
    private resourceBaseUrl_;
    private ResourceModel_;
    private contextCache_;
    private fsDriver_;
    private cachedOutputs_;
    private lastCodeHighlightCacheKey_;
    private cachedHighlightedCode_;
    private pluginOptions_;
    private extraRendererRules_;
    private allProcessedAssets_;
    private customCss_;
    constructor(options?: Options);
    private fsDriver;
    static pluginNames(): any[];
    private pluginOptions;
    private pluginEnabled;
    loadExtraRendererRule(id: string, assetPath: string, module: ExtraRendererRule['module'], pluginId: string): void;
    private ruleByKey;
    private processPluginAssets;
    private allProcessedAssets;
    allAssets(theme: RendererTheme, noteStyleOptions?: NoteStyleOptions): Promise<any>;
    private outputAssetsToExternalAssets_;
    private removeMarkdownItWrappingParagraph_;
    clearCache(): void;
    private removeLastNewLine;
    private shouldSkipHighlighting;
    render(body: string, theme?: RendererTheme, options?: RenderOptions): Promise<RenderResult>;
}
export {};
