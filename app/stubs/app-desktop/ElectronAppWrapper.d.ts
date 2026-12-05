// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/app-desktop/ElectronAppWrapper.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { LoggerWrapper } from '@joplin/utils/Logger';
import { Message, SendMessageOptions } from '@joplin/utils/ipc';
import { BrowserWindow, App, Menu } from 'electron';
export interface Options {
    env: string;
    profilePath: string | null;
    isDebugMode: boolean;
    isEndToEndTesting: boolean;
    initialCallbackUrl: string;
}
export default class ElectronAppWrapper {
    private electronApp_;
    private env_;
    private isDebugMode_;
    private profilePath_;
    private isEndToEndTesting_;
    private win_;
    private mainWindowHidden_;
    private pluginWindows_;
    private secondaryWindows_;
    private willQuitApp_;
    private enableUnresponsiveCheck_;
    private tray_;
    private buildDir_;
    private rendererProcessQuitReply_;
    private initialCallbackUrl_;
    private updaterService_;
    private customProtocolHandlers_;
    private updatePollInterval_;
    private joplinSession_;
    private profileLocker_;
    private ipcServer_;
    private ipcStartPort_;
    private mainProcessLoggerFilePath_;
    private ipcLogger_;
    private appLogger_;
    constructor(electronApp: App, { env, profilePath, isDebugMode, initialCallbackUrl, isEndToEndTesting }: Options);
    electronApp(): App;
    mainWindow(): BrowserWindow;
    activeWindow(): any;
    ipcServerStarted(): boolean;
    mainProcessLogFilePath(): string;
    windowById(joplinId: string): any;
    private windowIdFromWebContents;
    allAppWindows(): any[];
    env(): string;
    initialCallbackUrl(): string;
    handleAppFailure(errorMessage: string, canIgnore: boolean, isTesting?: boolean): Promise<void>;
    private createJoplinSession_;
    createWindow(): void;
    registerPluginWindow(pluginId: string, window: BrowserWindow): void;
    waitForElectronAppReady(): Promise<void>;
    private onExit;
    quit(): void;
    quitWithSyncCheck(dispatch: (action: {
        type: string;
        [key: string]: unknown;
    }) => void, syncPending: boolean): void;
    exit(errorCode?: number): void;
    trayShown(): boolean;
    hide(): void;
    buildDir(): string;
    private trayIconFilename_;
    createTray(contextMenu: Menu): void;
    destroyTray(): void;
    sendCrossAppIpcMessage(message: Message, port?: number | null, options?: SendMessageOptions): Promise<import("@joplin/utils/ipc").SendMessageOutput[]>;
    ensureSingleInstance(): Promise<boolean>;
    initializeAutoUpdaterService(logger: LoggerWrapper, devMode: boolean, includePreReleases: boolean): void;
    private startPeriodicUpdateCheck;
    private stopPeriodicUpdateCheck;
    getContentProtocolHandler(): import("./utils/customProtocols/handleCustomProtocols").CustomContentProtocolHandler;
    getPluginProtocolHandler(): import("./utils/customProtocols/handleCustomProtocols").CustomPluginProtocolHandler;
    setEnableUnresponsiveCheck(enabled: boolean): void;
    private fixLinuxAccessibility_;
    start(): Promise<void>;
    openCallbackUrl(url: string): Promise<void>;
}
