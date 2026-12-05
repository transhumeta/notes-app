// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/app-desktop/bridge.
// There is no implementation: provide your own module with these exports to wire the UI up.
import ElectronAppWrapper from './ElectronAppWrapper';
import { MessageBoxSyncOptions, MenuItemConstructorOptions, MenuItem, BrowserWindowConstructorOptions, FileFilter, SaveDialogOptions } from 'electron';
interface OpenDialogOptions {
    properties?: string[];
    defaultPath?: string;
    createDirectory?: boolean;
    filters?: FileFilter[];
}
type OnAllowedExtensionsChange = (newExtensions: string[]) => void;
interface MessageDialogOptions extends Omit<MessageBoxSyncOptions, 'message'> {
    message?: string;
}
export declare class Bridge {
    private electronWrapper_;
    private lastSelectedPaths_;
    private autoUploadCrashDumps_;
    private rootProfileDir_;
    private appName_;
    private appId_;
    private logFilePath_;
    private altInstanceId_;
    private extraAllowedExtensions_;
    private onAllowedExtensionsChangeListener_;
    private registeredGlobalHotkey_;
    constructor(electronWrapper: ElectronAppWrapper, appId: string, appName: string, rootProfileDir: string, autoUploadCrashDumps: boolean, altInstanceId: string);
    setLogFilePath(v: string): void;
    private getCrashDumpDirectory;
    private sentryInit;
    appId(): string;
    appName(): string;
    rootProfileDir(): string;
    electronApp(): ElectronAppWrapper;
    electronIsDev(): boolean;
    get autoUploadCrashDumps(): boolean;
    set autoUploadCrashDumps(v: boolean);
    get extraAllowedOpenExtensions(): string[];
    set extraAllowedOpenExtensions(newValue: string[]);
    setOnAllowedExtensionsChangeListener(listener: OnAllowedExtensionsChange): void;
    updateGlobalHotkey(accelerator: string): void;
    unregisterGlobalHotkey(): void;
    captureException(error: unknown): Promise<void>;
    buildDir(): string;
    vendorDir(): string;
    env(): string;
    processArgv(): any;
    getLocale: () => any;
    altInstanceId(): string;
    setupContextMenu(_spellCheckerMenuItemsHandler: (misspelledWord: string, dictionarySuggestions: string[]) => void): void;
    mainWindow(): BrowserWindow;
    activeWindow(): any;
    windowById(id: string): any;
    switchToWindow(windowId: string): void;
    switchToMainWindow(): void;
    setZoomFactor(zoom: number): void;
    showItemInFolder(fullPath: string): any;
    newBrowserWindow(options: BrowserWindowConstructorOptions): any;
    windowSetSize(width: number, height: number): any;
    openDevTools(): any;
    closeDevTools(): any;
    showSaveDialog(options: SaveDialogOptions): Promise<any>;
    showOpenDialog(options?: OpenDialogOptions): Promise<any>;
    private showMessageBox_;
    showErrorMessageBox(message: string, options?: MessageDialogOptions): number;
    showConfirmMessageBox(message: string, options?: MessageDialogOptions): boolean;
    showMessageBox(message: string, options?: MessageDialogOptions): number;
    showInfoMessageBox(message: string, options?: MessageDialogOptions): boolean;
    setLocale(locale: string): void;
    setEnableUnresponsiveCheck(enabled: boolean): void;
    get Menu(): any;
    get MenuItem(): any;
    openExternal(url: string): Promise<any>;
    openItem(fullPath: string): Promise<any>;
    screen(): any;
    shouldUseDarkColors(): any;
    addEventListener(name: string, fn: () => void): void;
    appLaunchCommand(env: string, altInstanceId?: string): {
        execPath: any;
        args: any[];
    };
    private launchAppInstanceById;
    launchAltAppInstance(env: string): Promise<void>;
    launchMainAppInstance(env: string): Promise<void>;
    restart(): Promise<void>;
    createImageFromPath(path: string): any;
    menuPopupFromTemplate(template: ((MenuItemConstructorOptions) | (MenuItem))[]): any;
    safeStorage: {
        isEncryptionAvailable(): any;
        encryptString(data: string): any;
        decryptString(base64Data: string): any;
        getSelectedStorageBackend(): any;
    };
}
export declare function initBridge(wrapper: ElectronAppWrapper, appId: string, appName: string, rootProfileDir: string, autoUploadCrashDumps: boolean, altInstanceId: string): Bridge;
export default function bridge(): Bridge;
export {};
