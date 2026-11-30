// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/CommandService.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { State } from '../reducer';
import { EventListenerCallback, EventName } from '../eventManager';
import BaseService from './BaseService';
import type { WhenClauseContext, WhenClauseContextOptions } from './commands/stateToWhenClauseContext';
import { Dispatch } from 'redux';
type LabelFunction = () => string;
type EnabledCondition = string;
type VisibleCondition = string;
export type MenuItemRole = 'undo' | 'redo' | 'cut' | 'copy' | 'paste' | 'pasteAndMatchStyle' | 'delete' | 'selectAll' | 'reload' | 'forceReload' | 'toggleDevTools' | 'resetZoom' | 'zoomIn' | 'zoomOut' | 'toggleSpellChecker' | 'togglefullscreen' | 'window' | 'minimize' | 'close' | 'help' | 'about' | 'services' | 'hide' | 'hideOthers' | 'unhide' | 'quit' | 'showSubstitutions' | 'toggleSmartQuotes' | 'toggleSmartDashes' | 'toggleTextReplacement' | 'startSpeaking' | 'stopSpeaking' | 'zoom' | 'front' | 'appMenu' | 'fileMenu' | 'editMenu' | 'viewMenu' | 'shareMenu' | 'recentDocuments' | 'toggleTabBar' | 'selectNextTab' | 'selectPreviousTab' | 'showAllTabs' | 'mergeAllWindows' | 'clearRecentDocuments' | 'moveTabToNewWindow' | 'windowMenu';
export interface CommandContext {
    state: State;
    dispatch: Dispatch;
}
export interface CommandRuntime {
    execute(context: CommandContext, ...args: any[]): Promise<any | void>;
    enabledCondition?: EnabledCondition;
    visibleCondition?: VisibleCondition;
    mapStateToTitle?(state: any): string;
    getPriority?(state: State, targetWindowId: string | null): number;
}
export interface CommandDeclaration {
    name: string;
    label?: LabelFunction | string;
    description?: string;
    parentLabel?: LabelFunction | string;
    iconName?: string;
    role?: MenuItemRole;
}
export interface Command {
    declaration: CommandDeclaration;
    runtime?: CommandRuntime | CommandRuntime[];
}
interface CommandSpec {
    declaration: CommandDeclaration;
    runtime: () => CommandRuntime;
}
export interface ComponentCommandSpec<ComponentType> {
    declaration: CommandDeclaration;
    runtime: (component: ComponentType) => CommandRuntime;
}
type ReduxStore = any;
interface Utils {
    store: ReduxStore;
}
export declare const utils: Utils;
interface CommandByNameOptions {
    mustExist?: boolean;
    runtimeMustBeRegistered?: boolean;
}
export interface SearchResult {
    commandName: string;
    title: string;
}
export interface RegisteredRuntime {
    deregister: () => void;
}
export interface ExecuteInWindowOptions {
    windowId: string | null;
    args: unknown[];
}
export default class CommandService extends BaseService {
    private static instance_;
    static instance(): CommandService;
    private commands_;
    private store_;
    private devMode_;
    private stateToWhenClauseContext_;
    initialize(store: ReduxStore, devMode: boolean, stateToWhenClauseContext: Function): void;
    on<Name extends EventName>(eventName: Name, callback: EventListenerCallback<Name>): void;
    off<Name extends EventName>(eventName: Name, callback: EventListenerCallback<Name>): void;
    searchCommands(query: string, returnAllWhenEmpty: boolean, excludeWithoutLabel?: boolean): SearchResult[];
    commandNames(publicOnly?: boolean): any[];
    commandByName(name: string, options?: CommandByNameOptions): Command;
    registerDeclaration(declaration: CommandDeclaration): void;
    unregisterDeclaration(name: string): void;
    registerRuntime(commandName: string, runtime: CommandRuntime, allowMultiple?: boolean): RegisteredRuntime;
    registerCommands(commands: CommandSpec[]): void;
    unregisterCommands(commands: CommandSpec[]): void;
    componentRegisterCommands<ComponentType>(component: ComponentType, commands: ComponentCommandSpec<ComponentType>[], allowMultiple?: boolean): RegisteredRuntime;
    componentUnregisterCommands(commands: ComponentCommandSpec<any>[]): void;
    unregisterRuntime(commandName: string): void;
    private createContext;
    private getRuntime;
    execute(commandName: string, ...args: any[]): Promise<any | void>;
    executeInWindow(commandName: string, options: ExecuteInWindowOptions): Promise<unknown | void>;
    scheduleExecute(commandName: string, args: unknown): void;
    currentWhenClauseContext(options?: WhenClauseContextOptions | null): WhenClauseContext;
    isPublic(commandName: string): boolean;
    isEnabled(commandName: string, whenClauseContext?: any): boolean;
    isVisible(commandName: string, whenClauseContext: WhenClauseContext): boolean;
    title(commandName: string, state?: any): string;
    iconName(commandName: string): string;
    label(commandName: string, fullLabel?: boolean): string;
    description(commandName: string): string;
    exists(commandName: string): boolean;
}
export {};
