// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/app-desktop/services/plugins/UserWebview.
// There is no implementation: provide your own module with these exports to wire the UI up.
export interface Props {
    html: string;
    scripts: string[];
    pluginId: string;
    viewId: string;
    themeId: number;
    minWidth?: number;
    minHeight?: number;
    fitToContent?: boolean;
    borderBottom?: boolean;
    theme?: Record<string, unknown>;
    onSubmit?: () => void;
    onDismiss?: () => void;
    onReady?: () => void;
}
export interface UserWebviewRef {
    formData: () => unknown;
    focus: () => void;
}
declare const _default: any;
export default _default;
