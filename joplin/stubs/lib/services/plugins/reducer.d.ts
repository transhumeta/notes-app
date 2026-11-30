// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/plugins/reducer.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { Draft } from 'immer';
import { ContainerType } from './WebviewController';
import { ButtonSpec } from './api/types';
interface PluginViewStateBase {
    id: string;
    type: string;
    buttons: ButtonSpec[];
    fitToContent?: boolean;
    scripts?: string[];
    html?: string;
    commandName?: string;
    location?: string;
    opened: boolean;
}
export interface PluginEditorViewState extends PluginViewStateBase {
    containerType: ContainerType.Editor;
    parentWindowId: string;
    active: boolean;
    editorTypeId: string;
}
interface PluginDialogViewState extends PluginViewStateBase {
    containerType: ContainerType.Dialog;
}
interface PluginPanelViewState extends PluginViewStateBase {
    containerType: ContainerType.Panel;
}
export type PluginViewState = PluginEditorViewState | PluginDialogViewState | PluginPanelViewState;
interface PluginViewStates {
    [key: string]: PluginViewState;
}
interface PluginContentScriptState {
    id: string;
    path: string;
}
interface PluginContentScriptStates {
    [type: string]: PluginContentScriptState[];
}
export interface PluginState {
    id: string;
    contentScripts: PluginContentScriptStates;
    views: PluginViewStates;
}
export interface ViewInfo {
    view: PluginViewState;
    plugin: PluginState;
}
export interface PluginStates {
    [key: string]: PluginState;
}
export interface PluginHtmlContent {
    [viewId: string]: string;
}
export interface PluginHtmlContents {
    [pluginId: string]: PluginHtmlContent;
}
export interface State {
    plugins: PluginStates;
    pluginHtmlContents: PluginHtmlContents;
    allPluginsStarted: boolean;
}
export declare const stateRootKey = "pluginService";
export declare const defaultState: State;
export declare const utils: {
    viewInfosByType: (plugins: PluginStates, type: string) => ViewInfo[];
    viewsByType: (plugins: PluginStates, type: string) => any[];
    viewInfoByViewId: (plugins: PluginStates, viewId: string) => ViewInfo;
    allViewIds: (plugins: PluginStates) => string[];
    commandNamesFromViews: (plugins: PluginStates, toolbarType: string) => string[];
};
declare const reducer: (draftRoot: Draft<any>, action: any) => void;
export default reducer;
