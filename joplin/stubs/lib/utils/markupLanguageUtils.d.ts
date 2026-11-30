// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/utils/markupLanguageUtils.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { MarkupLanguageUtils as BaseMarkupLanguageUtils } from '../markupLanguageUtils';
import { PluginStates } from '../services/plugins/reducer';
import { Options } from '@joplin/renderer/MarkupToHtml';
declare class MarkupLanguageUtils extends BaseMarkupLanguageUtils {
    newMarkupToHtml(plugins?: PluginStates, options?: Options): import("@joplin/renderer/MarkupToHtml").default;
}
declare const markupLanguageUtils: MarkupLanguageUtils;
export default markupLanguageUtils;
