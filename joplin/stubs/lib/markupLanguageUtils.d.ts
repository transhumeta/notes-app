// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/markupLanguageUtils.
// There is no implementation: provide your own module with these exports to wire the UI up.
import MarkupToHtml, { Options } from '@joplin/renderer/MarkupToHtml';
import { PluginStates } from './services/plugins/reducer';
import { MarkupLanguage } from '@joplin/renderer';
export declare class MarkupLanguageUtils {
    private lib_;
    extractImageUrls(language: MarkupLanguage, text: string): string[];
    extractPdfUrls(language: MarkupLanguage, text: string): string[];
    newMarkupToHtml(_plugins?: PluginStates, options?: Options): MarkupToHtml;
}
declare const markupLanguageUtils: MarkupLanguageUtils;
export default markupLanguageUtils;
