// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/renderer/HtmlToHtml.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { Options as NoteStyleOptions } from './noteStyle';
import { FsDriver, MarkupRenderer, OptionsResourceModel, RenderOptions, RenderResult, RendererTheme } from './types';
export interface SplittedHtml {
    html: string;
    css: string;
}
interface Options {
    ResourceModel?: OptionsResourceModel;
    resourceBaseUrl?: string;
    fsDriver?: FsDriver;
}
export default class HtmlToHtml implements MarkupRenderer {
    private resourceBaseUrl_;
    private ResourceModel_;
    private cache_;
    private fsDriver_;
    constructor(options?: Options);
    fsDriver(): FsDriver;
    allAssets(theme: RendererTheme, noteStyleOptions?: NoteStyleOptions): Promise<any[]>;
    clearCache(): void;
    render(markup: string, theme: RendererTheme, options: RenderOptions): Promise<RenderResult>;
}
export declare const splitHtml: (html: string) => SplittedHtml;
export {};
