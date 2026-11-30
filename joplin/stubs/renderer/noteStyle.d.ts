// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/renderer/noteStyle.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { RendererTheme } from './types';
export interface Options {
    contentMaxWidth?: number;
    contentMaxWidthTarget?: string;
    contentWrapperSelector?: string;
    scrollbarSize?: number;
    baseFontFamily?: string;
    themeId?: number;
    whiteBackgroundNoteRendering?: boolean;
}
export declare const whiteBackgroundNoteStyle: () => string;
export default function (theme: RendererTheme, options?: Options): string[];
